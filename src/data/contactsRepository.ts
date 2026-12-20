import { Contact, ContactInput, pickAvatarColors } from '../domain/contact';

export interface ContactsRepository {
  getContacts(): Promise<Contact[]>;
  addContact(input: ContactInput): Promise<Contact>;
  updateContact(id: string, input: ContactInput): Promise<Contact>;
  deleteContact(id: string): Promise<void>;
  resetSampleContacts(): Promise<Contact[]>;
}

export const CONTACTS_STORAGE_KEY = 'people_preferences.contacts_v1';

export const DEFAULT_SAMPLE_CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'Alex Morgan',
    phoneNumber: '+1 202 555 0148',
    email: 'alex@example.com',
    avatarBg: '#DCE7FF',
    avatarFg: '#4263C7',
  },
  {
    id: '2',
    name: 'Elena Rostova',
    phoneNumber: '+372 555 0194',
    email: 'elena.rostova@example.com\nelena@studio.ee',
    avatarBg: '#E7ECFF',
    avatarFg: '#4659B5',
  },
  {
    id: '3',
    name: 'Jordan Lee',
    phoneNumber: '+44 20 7946 0958',
    email: 'jordan@example.com',
    avatarBg: '#D9F2E8',
    avatarFg: '#32896A',
  },
  {
    id: '4',
    name: 'Marcus Vance',
    phoneNumber: '+1 312 555 0123\n+1 312 555 0199',
    email: '',
    avatarBg: '#EDE7FF',
    avatarFg: '#5B49B5',
  },
  {
    id: '5',
    name: 'Priya Patel',
    phoneNumber: '',
    email: 'priya.patel@example.com',
    avatarBg: '#FFF0D9',
    avatarFg: '#A8671F',
  },
  {
    id: '6',
    name: 'Sara Khan',
    phoneNumber: '+1 415 555 0182',
    email: 'sara@example.com',
    avatarBg: '#FCE6D9',
    avatarFg: '#BD7045',
  },
];

function generateContactId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `contact_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeInput(input: ContactInput): ContactInput {
  return {
    name: input.name.trim(),
    phoneNumber: input.phoneNumber
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .join('\n'),
    email: input.email
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .join('\n'),
  };
}

export class LocalStorageContactsRepository implements ContactsRepository {
  private readStoredContacts(): Contact[] {
    try {
      const raw = window.localStorage.getItem(CONTACTS_STORAGE_KEY);
      if (raw === null) {
        const seeded = DEFAULT_SAMPLE_CONTACTS.map((c) => ({ ...c }));
        this.writeStoredContacts(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is Contact =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.phoneNumber === 'string' &&
          typeof item.email === 'string'
      );
    } catch {
      return DEFAULT_SAMPLE_CONTACTS.map((c) => ({ ...c }));
    }
  }

  private writeStoredContacts(contacts: Contact[]): void {
    try {
      window.localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
    } catch {
      // Ignore storage quota or restricted-mode errors
    }
  }

  async getContacts(): Promise<Contact[]> {
    return this.readStoredContacts();
  }

  async addContact(input: ContactInput): Promise<Contact> {
    const normalized = normalizeInput(input);
    const id = generateContactId();
    const { avatarBg, avatarFg } = pickAvatarColors(normalized.name || id);
    const created: Contact = {
      id,
      name: normalized.name,
      phoneNumber: normalized.phoneNumber,
      email: normalized.email,
      avatarBg,
      avatarFg,
    };
    const existing = this.readStoredContacts();
    this.writeStoredContacts([...existing, created]);
    return created;
  }

  async updateContact(id: string, input: ContactInput): Promise<Contact> {
    const normalized = normalizeInput(input);
    const existing = this.readStoredContacts();
    const target = existing.find((c) => c.id === id);
    if (!target) {
      throw new Error(`Contact ${id} not found`);
    }
    const updated: Contact = {
      ...target,
      name: normalized.name,
      phoneNumber: normalized.phoneNumber,
      email: normalized.email,
    };
    this.writeStoredContacts(existing.map((c) => (c.id === id ? updated : c)));
    return updated;
  }

  async deleteContact(id: string): Promise<void> {
    const existing = this.readStoredContacts();
    this.writeStoredContacts(existing.filter((c) => c.id !== id));
  }

  async resetSampleContacts(): Promise<Contact[]> {
    const seeded = DEFAULT_SAMPLE_CONTACTS.map((c) => ({ ...c }));
    this.writeStoredContacts(seeded);
    return seeded;
  }
}
