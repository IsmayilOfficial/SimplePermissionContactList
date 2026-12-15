import { Contact } from '../domain/contact';

export interface ContactsRepository {
  getContacts(): Promise<Contact[]>;
}

const SAMPLE_CONTACTS: Contact[] = [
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

export class SampleContactsRepository implements ContactsRepository {
  async getContacts(): Promise<Contact[]> {
    return [...SAMPLE_CONTACTS].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  }
}
