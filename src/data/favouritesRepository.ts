export interface FavouritesRepository {
  getFavouriteIds(): Set<string>;
  saveFavouriteIds(ids: Set<string>): void;
}

const STORAGE_KEY = 'people_preferences.favourite_contact_ids';

export class LocalStorageFavouritesRepository implements FavouritesRepository {
  getFavouriteIds(): Set<string> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.filter((item): item is string => typeof item === 'string'));
      }
      return new Set();
    } catch {
      return new Set();
    }
  }

  saveFavouriteIds(ids: Set<string>): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
}
