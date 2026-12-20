import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ContactsRepository } from '../data/contactsRepository';
import { FavouritesRepository } from '../data/favouritesRepository';
import { Contact, ContactInput } from '../domain/contact';
import { useContactsController } from './useContactsController';

class FakeContactsRepository implements ContactsRepository {
  private items: Contact[];
  private shouldFail: boolean;

  constructor(initial: Contact[], shouldFail = false) {
    this.items = [...initial];
    this.shouldFail = shouldFail;
  }

  async getContacts(): Promise<Contact[]> {
    if (this.shouldFail) throw new Error('Simulated provider error');
    return [...this.items];
  }

  async addContact(input: ContactInput): Promise<Contact> {
    const created: Contact = {
      id: String(this.items.length + 1),
      name: input.name.trim(),
      phoneNumber: input.phoneNumber.trim(),
      email: input.email.trim(),
    };
    this.items.push(created);
    return created;
  }

  async updateContact(id: string, input: ContactInput): Promise<Contact> {
    const updated: Contact = {
      id,
      name: input.name.trim(),
      phoneNumber: input.phoneNumber.trim(),
      email: input.email.trim(),
    };
    this.items = this.items.map((c) => (c.id === id ? updated : c));
    return updated;
  }

  async deleteContact(id: string): Promise<void> {
    this.items = this.items.filter((c) => c.id !== id);
  }

  async resetSampleContacts(): Promise<Contact[]> {
    return [...this.items];
  }
}

class FakeFavouritesRepository implements FavouritesRepository {
  savedIds = new Set<string>();

  getFavouriteIds(): Set<string> {
    return new Set(this.savedIds);
  }

  saveFavouriteIds(ids: Set<string>): void {
    this.savedIds = new Set(ids);
  }
}

const seedContacts: Contact[] = [
  { id: '1', name: 'Alice', phoneNumber: '111', email: 'alice@example.com' },
  { id: '2', name: 'Bob', phoneNumber: '222', email: 'bob@example.com' },
];

describe('useContactsController', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('handles permission grant, denial, and reset transitions', async () => {
    const { result } = renderHook(() =>
      useContactsController(
        new FakeContactsRepository(seedContacts),
        new FakeFavouritesRepository()
      )
    );

    expect(result.current.uiState.permissionStatus).toBe('prompt');

    act(() => {
      result.current.denyPermission();
    });
    expect(result.current.uiState.permissionStatus).toBe('denied');
    expect(result.current.uiState.message).toBe('PERMISSION_REQUIRED');

    act(() => {
      result.current.grantPermission();
    });
    await waitFor(() => {
      expect(result.current.uiState.visibleContacts).toHaveLength(2);
    });
    expect(result.current.uiState.message).toBe('NONE');

    act(() => {
      result.current.resetPermission();
    });
    expect(result.current.uiState.permissionStatus).toBe('prompt');
    expect(result.current.uiState.visibleContacts).toHaveLength(0);
  });

  it('filters by query, toggles favourites, sorts, and cleans up deleted favourites', async () => {
    const favRepo = new FakeFavouritesRepository();
    const { result } = renderHook(() =>
      useContactsController(new FakeContactsRepository(seedContacts), favRepo)
    );

    act(() => {
      result.current.grantPermission();
    });
    await waitFor(() => {
      expect(result.current.uiState.visibleContacts).toHaveLength(2);
    });

    act(() => {
      result.current.setQuery('BOB');
    });
    expect(result.current.uiState.visibleContacts.map((c) => c.name)).toEqual(['Bob']);

    act(() => {
      result.current.setQuery('');
      result.current.setSortBy('name-desc');
    });
    expect(result.current.uiState.visibleContacts.map((c) => c.name)).toEqual(['Bob', 'Alice']);

    act(() => {
      result.current.toggleFavourite(seedContacts[1]);
      result.current.toggleFavouritesFilter();
    });
    expect(favRepo.savedIds).toEqual(new Set(['2']));
    expect(result.current.uiState.visibleContacts.map((c) => c.name)).toEqual(['Bob']);

    await act(async () => {
      await result.current.deleteContact('2');
    });
    expect(favRepo.savedIds.size).toBe(0);
    expect(result.current.uiState.visibleContacts).toHaveLength(0);
    expect(result.current.uiState.message).toBe('NO_FAVOURITES');
  });

  it('adds and updates contacts through repository', async () => {
    const { result } = renderHook(() =>
      useContactsController(
        new FakeContactsRepository(seedContacts),
        new FakeFavouritesRepository()
      )
    );

    act(() => {
      result.current.grantPermission();
    });
    await waitFor(() => {
      expect(result.current.uiState.visibleContacts).toHaveLength(2);
    });

    let addedId = '';
    await act(async () => {
      const created = await result.current.addContact({
        name: 'Clara',
        phoneNumber: '333',
        email: 'clara@example.com',
      });
      addedId = created.id;
    });
    expect(result.current.uiState.contacts.map((c) => c.name)).toContain('Clara');

    await act(async () => {
      await result.current.updateContact(addedId, {
        name: 'Clara Oswald',
        phoneNumber: '333',
        email: 'clara.oswald@example.com',
      });
    });
    expect(result.current.uiState.contacts.find((c) => c.id === addedId)?.name).toBe(
      'Clara Oswald'
    );
  });

  it('publishes LOAD_FAILED when repository rejects', async () => {
    const { result } = renderHook(() =>
      useContactsController(
        new FakeContactsRepository([], true),
        new FakeFavouritesRepository()
      )
    );

    act(() => {
      result.current.grantPermission();
    });
    await waitFor(() => {
      expect(result.current.uiState.message).toBe('LOAD_FAILED');
    });
    expect(result.current.uiState.isLoading).toBe(false);
  });
});
