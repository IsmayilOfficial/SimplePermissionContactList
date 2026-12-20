import { beforeEach, describe, expect, it } from 'vitest';
import {
  CONTACTS_STORAGE_KEY,
  DEFAULT_SAMPLE_CONTACTS,
  LocalStorageContactsRepository,
} from './contactsRepository';

describe('LocalStorageContactsRepository', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds sample contacts on initial read', async () => {
    const repo = new LocalStorageContactsRepository();
    const contacts = await repo.getContacts();
    expect(contacts).toHaveLength(DEFAULT_SAMPLE_CONTACTS.length);
    expect(window.localStorage.getItem(CONTACTS_STORAGE_KEY)).not.toBeNull();
  });

  it('supports adding, updating, and deleting contacts persistently', async () => {
    const repo = new LocalStorageContactsRepository();
    await repo.getContacts();

    const created = await repo.addContact({
      name: '  Taylor Swift  ',
      phoneNumber: ' +1 555 0100 \n +1 555 0101 ',
      email: ' taylor@example.com ',
    });
    expect(created.name).toBe('Taylor Swift');
    expect(created.phoneNumber).toBe('+1 555 0100\n+1 555 0101');
    expect(created.email).toBe('taylor@example.com');

    const updated = await repo.updateContact(created.id, {
      name: 'Taylor S.',
      phoneNumber: '+1 555 0199',
      email: 'ts@example.com',
    });
    expect(updated.name).toBe('Taylor S.');

    await repo.deleteContact(created.id);
    const afterDelete = await repo.getContacts();
    expect(afterDelete.some((c) => c.id === created.id)).toBe(false);
  });

  it('keeps empty state after deleting all contacts until reset', async () => {
    const repo = new LocalStorageContactsRepository();
    const initial = await repo.getContacts();
    for (const contact of initial) {
      await repo.deleteContact(contact.id);
    }

    expect(await repo.getContacts()).toEqual([]);

    const restored = await repo.resetSampleContacts();
    expect(restored).toHaveLength(DEFAULT_SAMPLE_CONTACTS.length);
  });
});
