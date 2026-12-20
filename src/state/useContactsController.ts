import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ContactsRepository,
  LocalStorageContactsRepository,
} from '../data/contactsRepository';
import {
  FavouritesRepository,
  LocalStorageFavouritesRepository,
} from '../data/favouritesRepository';
import {
  Contact,
  ContactInput,
  ContactSearch,
  SortOption,
  sortContacts,
} from '../domain/contact';

export type ContactsMessage =
  | 'NONE'
  | 'LOADING'
  | 'EMPTY'
  | 'NO_RESULTS'
  | 'NO_FAVOURITES'
  | 'PERMISSION_REQUIRED'
  | 'LOAD_FAILED';

export type PermissionStatus = 'prompt' | 'granted' | 'denied';

export interface ContactsUiState {
  contacts: Contact[];
  visibleContacts: Contact[];
  favouriteIds: Set<string>;
  query: string;
  showFavouritesOnly: boolean;
  sortBy: SortOption;
  isLoading: boolean;
  message: ContactsMessage;
  permissionStatus: PermissionStatus;
}

export const PERMISSION_STORAGE_KEY = 'people_preferences.contacts_permission_granted';

function readStoredPermission(): PermissionStatus {
  try {
    return window.localStorage.getItem(PERMISSION_STORAGE_KEY) === 'true'
      ? 'granted'
      : 'prompt';
  } catch {
    return 'prompt';
  }
}

function saveStoredPermission(granted: boolean): void {
  try {
    if (granted) {
      window.localStorage.setItem(PERMISSION_STORAGE_KEY, 'true');
    } else {
      window.localStorage.removeItem(PERMISSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function useContactsController(
  contactsRepository?: ContactsRepository,
  favouritesRepository?: FavouritesRepository
) {
  const [contactsRepo] = useState<ContactsRepository>(
    () => contactsRepository ?? new LocalStorageContactsRepository()
  );
  const [favouritesRepo] = useState<FavouritesRepository>(
    () => favouritesRepository ?? new LocalStorageFavouritesRepository()
  );

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(() =>
    favouritesRepo.getFavouriteIds()
  );
  const [query, setQuery] = useState('');
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [isLoading, setIsLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>(() =>
    readStoredPermission()
  );

  const loadContacts = useCallback(async () => {
    setIsLoading(true);
    setLoadFailed(false);
    try {
      const loaded = await contactsRepo.getContacts();
      setContacts(loaded);
    } catch {
      setContacts([]);
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, [contactsRepo]);

  useEffect(() => {
    if (permissionStatus === 'granted') {
      void loadContacts();
    }
  }, [permissionStatus, loadContacts]);

  const grantPermission = useCallback(() => {
    saveStoredPermission(true);
    setPermissionStatus('granted');
  }, []);

  const denyPermission = useCallback(() => {
    saveStoredPermission(false);
    setContacts([]);
    setLoadFailed(false);
    setIsLoading(false);
    setPermissionStatus('denied');
  }, []);

  const resetPermission = useCallback(() => {
    saveStoredPermission(false);
    setContacts([]);
    setLoadFailed(false);
    setIsLoading(false);
    setPermissionStatus('prompt');
  }, []);

  const requestPermissionPrompt = useCallback(() => {
    setPermissionStatus('prompt');
  }, []);

  const toggleFavouritesFilter = useCallback(() => {
    setShowFavouritesOnly((prev) => !prev);
  }, []);

  const toggleFavourite = useCallback(
    (contact: Contact) => {
      setFavouriteIds((prev) => {
        const next = new Set(prev);
        if (next.has(contact.id)) {
          next.delete(contact.id);
        } else {
          next.add(contact.id);
        }
        favouritesRepo.saveFavouriteIds(next);
        return next;
      });
    },
    [favouritesRepo]
  );

  const addContact = useCallback(
    async (input: ContactInput): Promise<Contact> => {
      const created = await contactsRepo.addContact(input);
      setContacts((prev) => [...prev, created]);
      return created;
    },
    [contactsRepo]
  );

  const updateContact = useCallback(
    async (id: string, input: ContactInput): Promise<Contact> => {
      const updated = await contactsRepo.updateContact(id, input);
      setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
      return updated;
    },
    [contactsRepo]
  );

  const deleteContact = useCallback(
    async (id: string): Promise<void> => {
      await contactsRepo.deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
      setFavouriteIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        favouritesRepo.saveFavouriteIds(next);
        return next;
      });
    },
    [contactsRepo, favouritesRepo]
  );

  const restoreSampleContacts = useCallback(async (): Promise<void> => {
    const restored = await contactsRepo.resetSampleContacts();
    setContacts(restored);
  }, [contactsRepo]);

  const visibleContacts = useMemo(() => {
    if (permissionStatus !== 'granted' || isLoading || loadFailed) {
      return [];
    }
    const searched = ContactSearch.filter(contacts, query);
    const filtered = showFavouritesOnly
      ? searched.filter((contact) => favouriteIds.has(contact.id))
      : searched;
    return sortContacts(filtered, sortBy, favouriteIds);
  }, [
    contacts,
    favouriteIds,
    isLoading,
    loadFailed,
    permissionStatus,
    query,
    showFavouritesOnly,
    sortBy,
  ]);

  const message: ContactsMessage = useMemo(() => {
    if (permissionStatus === 'denied') return 'PERMISSION_REQUIRED';
    if (permissionStatus === 'prompt') return 'NONE';
    if (isLoading) return 'LOADING';
    if (loadFailed) return 'LOAD_FAILED';
    if (visibleContacts.length > 0) return 'NONE';
    if (contacts.length === 0) return 'EMPTY';
    if (showFavouritesOnly && query.trim().length === 0) return 'NO_FAVOURITES';
    return 'NO_RESULTS';
  }, [
    contacts.length,
    isLoading,
    loadFailed,
    permissionStatus,
    query,
    showFavouritesOnly,
    visibleContacts.length,
  ]);

  const uiState: ContactsUiState = {
    contacts,
    visibleContacts,
    favouriteIds,
    query,
    showFavouritesOnly,
    sortBy,
    isLoading,
    message,
    permissionStatus,
  };

  return {
    uiState,
    setQuery,
    setSortBy,
    toggleFavouritesFilter,
    toggleFavourite,
    addContact,
    updateContact,
    deleteContact,
    restoreSampleContacts,
    grantPermission,
    denyPermission,
    resetPermission,
    requestPermissionPrompt,
    reloadContacts: loadContacts,
  };
}
