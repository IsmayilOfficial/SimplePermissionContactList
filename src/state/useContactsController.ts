import { useCallback, useEffect, useMemo, useState } from 'react';
import { ContactsRepository, SampleContactsRepository } from '../data/contactsRepository';
import {
  FavouritesRepository,
  LocalStorageFavouritesRepository,
} from '../data/favouritesRepository';
import { Contact, ContactSearch } from '../domain/contact';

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
  isLoading: boolean;
  message: ContactsMessage;
  permissionStatus: PermissionStatus;
}

const PERMISSION_STORAGE_KEY = 'people_preferences.contacts_permission_granted';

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
  contactsRepository: ContactsRepository = new SampleContactsRepository(),
  favouritesRepository: FavouritesRepository = new LocalStorageFavouritesRepository()
) {
  const [contactsRepo] = useState(() => contactsRepository);
  const [favouritesRepo] = useState(() => favouritesRepository);

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(() =>
    favouritesRepo.getFavouriteIds()
  );
  const [query, setQuery] = useState('');
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);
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

  const visibleContacts = useMemo(() => {
    if (permissionStatus !== 'granted' || isLoading || loadFailed) {
      return [];
    }
    const searched = ContactSearch.filter(contacts, query);
    return showFavouritesOnly
      ? searched.filter((contact) => favouriteIds.has(contact.id))
      : searched;
  }, [contacts, favouriteIds, isLoading, loadFailed, permissionStatus, query, showFavouritesOnly]);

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
    isLoading,
    message,
    permissionStatus,
  };

  return {
    uiState,
    setQuery,
    toggleFavouritesFilter,
    toggleFavourite,
    grantPermission,
    denyPermission,
    requestPermissionPrompt,
    reloadContacts: loadContacts,
  };
}
