export interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  photoUrl?: string | null;
  avatarBg?: string;
  avatarFg?: string;
}

export type SortOption = 'name-asc' | 'name-desc' | 'favourites-first';

export interface ContactInput {
  name: string;
  phoneNumber: string;
  email: string;
}

const AVATAR_PALETTE: ReadonlyArray<{ bg: string; fg: string }> = [
  { bg: '#DCE7FF', fg: '#4263C7' },
  { bg: '#E7ECFF', fg: '#4659B5' },
  { bg: '#D9F2E8', fg: '#32896A' },
  { bg: '#EDE7FF', fg: '#5B49B5' },
  { bg: '#FFF0D9', fg: '#A8671F' },
  { bg: '#FCE6D9', fg: '#BD7045' },
];

export function pickAvatarColors(seed: string): { avatarBg: string; avatarFg: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const entry = AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
  return { avatarBg: entry.bg, avatarFg: entry.fg };
}

export const ContactSearch = {
  filter(contacts: Contact[], query: string): Contact[] {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return contacts;

    return contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(normalizedQuery) ||
        contact.phoneNumber.toLowerCase().includes(normalizedQuery) ||
        contact.email.toLowerCase().includes(normalizedQuery)
    );
  },
};

export function sortContacts(
  contacts: Contact[],
  sortBy: SortOption,
  favouriteIds: Set<string>
): Contact[] {
  const copy = [...contacts];
  copy.sort((a, b) => {
    const nameA = a.name.trim() || 'Unnamed contact';
    const nameB = b.name.trim() || 'Unnamed contact';

    if (sortBy === 'favourites-first') {
      const favA = favouriteIds.has(a.id) ? 0 : 1;
      const favB = favouriteIds.has(b.id) ? 0 : 1;
      if (favA !== favB) return favA - favB;
    }

    const cmp = nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
    return sortBy === 'name-desc' ? -cmp : cmp;
  });
  return copy;
}

export function getPrimaryPhone(phoneNumber: string): string | null {
  const line = phoneNumber
    .split(/\r?\n/)
    .map((part) => part.trim())
    .find((part) => part.length > 0);
  return line ?? null;
}

export function getPrimaryEmail(email: string): string | null {
  const line = email
    .split(/[\r\n,;]+/)
    .map((part) => part.trim())
    .find((part) => part.length > 0);
  return line ?? null;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
