export interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  photoUrl?: string | null;
  avatarBg?: string;
  avatarFg?: string;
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

export function getPrimaryPhone(phoneNumber: string): string | null {
  const line = phoneNumber
    .split(/\r?\n/)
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
