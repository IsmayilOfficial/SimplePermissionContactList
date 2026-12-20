import { describe, expect, it } from 'vitest';
import {
  Contact,
  ContactSearch,
  getInitials,
  getPrimaryEmail,
  getPrimaryPhone,
  sortContacts,
} from './contact';

const sample: Contact[] = [
  { id: '1', name: 'Alex Morgan', phoneNumber: '+1 202 555 0148', email: 'alex@example.com' },
  { id: '2', name: 'Sara Khan', phoneNumber: '+1 415 555 0182', email: 'sara@example.com' },
  { id: '3', name: 'Jordan Lee', phoneNumber: '+44 20 7946 0958', email: 'jordan@example.com' },
];

describe('ContactSearch', () => {
  it('filters case-insensitively across name, phone, and email', () => {
    expect(ContactSearch.filter(sample, '  sara ')).toEqual([sample[1]]);
    expect(ContactSearch.filter(sample, '7946')).toEqual([sample[2]]);
    expect(ContactSearch.filter(sample, 'ALEX@EXAMPLE.COM')).toEqual([sample[0]]);
    expect(ContactSearch.filter(sample, '   ')).toEqual(sample);
  });
});

describe('sortContacts', () => {
  it('sorts ascending and descending by name', () => {
    const asc = sortContacts(sample, 'name-asc', new Set());
    expect(asc.map((c) => c.name)).toEqual(['Alex Morgan', 'Jordan Lee', 'Sara Khan']);

    const desc = sortContacts(sample, 'name-desc', new Set());
    expect(desc.map((c) => c.name)).toEqual(['Sara Khan', 'Jordan Lee', 'Alex Morgan']);
  });

  it('places favourites first when sortBy is favourites-first', () => {
    const sorted = sortContacts(sample, 'favourites-first', new Set(['2']));
    expect(sorted.map((c) => c.id)).toEqual(['2', '1', '3']);
  });
});

describe('contact helpers', () => {
  it('extracts primary phone and email from multi-line fields', () => {
    expect(getPrimaryPhone('\n +1 111 \n +1 222')).toBe('+1 111');
    expect(getPrimaryPhone('   \n  ')).toBeNull();
    expect(getPrimaryEmail('first@example.com\nsecond@example.com')).toBe('first@example.com');
    expect(getPrimaryEmail('')).toBeNull();
  });

  it('computes initials cleanly', () => {
    expect(getInitials('Alex Morgan')).toBe('AM');
    expect(getInitials('Cher')).toBe('CH');
    expect(getInitials('')).toBe('?');
  });
});
