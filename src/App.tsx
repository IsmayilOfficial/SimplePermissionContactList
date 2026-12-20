import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Plus,
  RotateCcw,
  Search,
  Star,
  X,
} from 'lucide-react';
import { Contact, ContactInput, SortOption } from './domain/contact';
import { ContactsMessage, useContactsController } from './state/useContactsController';
import { GlassCanvas } from './components/GlassCanvas';
import { ContactCard } from './components/ContactCard';
import { ContactDetailsDialog } from './components/ContactDetailsDialog';
import { ContactFormDialog } from './components/ContactFormDialog';
import { PermissionDialog } from './components/PermissionDialog';
import { WriteEmailView } from './components/WriteEmailView';

const MESSAGE_TEXT: Record<Exclude<ContactsMessage, 'NONE'>, string> = {
  LOADING: 'Loading your contacts…',
  EMPTY: 'No contacts to show yet.',
  NO_RESULTS: 'No matches. Try another name, phone or email.',
  NO_FAVOURITES: 'No favourites yet. Star a contact to keep it here.',
  PERMISSION_REQUIRED: 'Allow contacts access to see the people saved on your device.',
  LOAD_FAILED: 'Could not load contacts. Please check access and try again.',
};

export function App() {
  const {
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
    reloadContacts,
  } = useContactsController();

  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [composeEmailTo, setComposeEmailTo] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const selectedContact = useMemo(
    () => uiState.contacts.find((c) => c.id === selectedContactId) ?? null,
    [uiState.contacts, selectedContactId]
  );

  const handleSaveContact = async (input: ContactInput, existingId?: string) => {
    if (existingId) {
      await updateContact(existingId, input);
    } else {
      await addContact(input);
    }
  };

  if (composeEmailTo !== null) {
    return (
      <GlassCanvas>
        <WriteEmailView
          initialRecipient={composeEmailTo}
          onBack={() => setComposeEmailTo(null)}
        />
      </GlassCanvas>
    );
  }

  const emptyMessage =
    uiState.message !== 'NONE' ? MESSAGE_TEXT[uiState.message] : null;
  const isGranted = uiState.permissionStatus === 'granted';

  return (
    <GlassCanvas>
      <header className="flex items-start justify-between gap-3 pt-7">
        <div>
          <h1 className="text-[30px] font-bold tracking-tight text-[#202944]">
            Your people
          </h1>
          <p className="mt-1 text-[14px] text-[#66718D]">
            All your connections, in one place
          </p>
        </div>

        <div className="flex items-center gap-2 pt-1.5">
          {uiState.permissionStatus !== 'prompt' && (
            <button
              type="button"
              onClick={resetPermission}
              title="Reset contacts permission"
              aria-label="Reset contacts permission"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[12px] border border-white/75 bg-[#EFFFFFFF] px-3 text-[12px] font-semibold text-[#66718D] shadow-xs transition hover:bg-white hover:text-[#202944]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset access</span>
            </button>
          )}

          {isGranted && (
            <button
              type="button"
              onClick={() => {
                setEditingContact(null);
                setFormOpen(true);
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(88,111,208,0.25)] transition hover:opacity-95"
              style={{
                background: 'linear-gradient(90deg, #7187E8 0%, #586FD0 100%)',
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </button>
          )}
        </div>
      </header>

      <div className="relative mt-[22px]">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-[#8993AA]"
        />
        <input
          type="search"
          aria-label="Search name, phone or email"
          value={uiState.query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone or email"
          className="h-[52px] w-full rounded-[20px] border border-white/75 bg-[#EFFFFFFF] pr-10 pl-11 text-[15px] text-[#202944] placeholder-[#8993AA] shadow-[0_4px_14px_rgba(32,41,68,0.04)] outline-none focus:border-[#6278D8]"
        />
        {uiState.query.length > 0 && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery('')}
            className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#8993AA] transition hover:bg-[#E7ECFF] hover:text-[#202944]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={toggleFavouritesFilter}
          aria-pressed={uiState.showFavouritesOnly}
          className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 text-[13px] font-semibold transition ${
            uiState.showFavouritesOnly
              ? 'bg-[#6278D8] text-white shadow-xs'
              : 'bg-[#E7ECFF] text-[#202944] hover:bg-[#DCE4FF]'
          }`}
        >
          <Star
            className={`h-3.5 w-3.5 ${
              uiState.showFavouritesOnly ? 'fill-white text-white' : 'text-[#6278D8]'
            }`}
          />
          <span>{uiState.showFavouritesOnly ? 'Show all' : 'Favourites'}</span>
        </button>

        <div className="relative inline-flex items-center">
          <ArrowUpDown
            aria-hidden="true"
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#6278D8]"
          />
          <select
            aria-label="Sort contacts"
            value={uiState.sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 cursor-pointer appearance-none rounded-[12px] border border-white/75 bg-[#EFFFFFFF] pr-4 pl-8 text-[13px] font-semibold text-[#202944] shadow-xs outline-none focus:border-[#6278D8]"
          >
            <option value="name-asc">Name (A–Z)</option>
            <option value="name-desc">Name (Z–A)</option>
            <option value="favourites-first">Favourites first</option>
          </select>
        </div>
      </div>

      <main className="mt-3 pb-5">
        {emptyMessage ? (
          <div className="flex flex-col items-center justify-center px-7 py-16 text-center">
            <p className="text-[15px] text-[#66718D]">{emptyMessage}</p>
            {uiState.message === 'PERMISSION_REQUIRED' && (
              <button
                type="button"
                onClick={requestPermissionPrompt}
                className="mt-4 h-10 cursor-pointer rounded-[14px] px-5 text-[14px] font-semibold text-white shadow-xs transition hover:opacity-95"
                style={{
                  background: 'linear-gradient(90deg, #7187E8 0%, #586FD0 100%)',
                }}
              >
                Grant access
              </button>
            )}
            {uiState.message === 'EMPTY' && isGranted && (
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingContact(null);
                    setFormOpen(true);
                  }}
                  className="h-10 cursor-pointer rounded-[14px] px-5 text-[14px] font-semibold text-white shadow-xs transition hover:opacity-95"
                  style={{
                    background: 'linear-gradient(90deg, #7187E8 0%, #586FD0 100%)',
                  }}
                >
                  Add contact
                </button>
                <button
                  type="button"
                  onClick={() => void restoreSampleContacts()}
                  className="h-10 cursor-pointer rounded-[14px] bg-[#E7ECFF] px-5 text-[14px] font-semibold text-[#4659B5] transition hover:bg-[#DCE4FF]"
                >
                  Restore sample contacts
                </button>
              </div>
            )}
            {uiState.message === 'LOAD_FAILED' && (
              <button
                type="button"
                onClick={() => void reloadContacts()}
                className="mt-4 h-10 cursor-pointer rounded-[14px] bg-[#E7ECFF] px-5 text-[14px] font-semibold text-[#4659B5] transition hover:bg-[#DCE4FF]"
              >
                Try again
              </button>
            )}
          </div>
        ) : (
          <div>
            {uiState.visibleContacts.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                isFavourite={uiState.favouriteIds.has(contact.id)}
                onToggleFavourite={toggleFavourite}
                onShowDetails={(item) => setSelectedContactId(item.id)}
                onComposeEmail={(item) => setComposeEmailTo(item.email)}
              />
            ))}
          </div>
        )}
      </main>

      <ContactDetailsDialog
        contact={selectedContact}
        isFavourite={selectedContact ? uiState.favouriteIds.has(selectedContact.id) : false}
        onClose={() => setSelectedContactId(null)}
        onToggleFavourite={toggleFavourite}
        onComposeEmail={(item) => setComposeEmailTo(item.email)}
        onEdit={(item) => {
          setEditingContact(item);
          setFormOpen(true);
        }}
        onDelete={deleteContact}
      />

      <ContactFormDialog
        open={formOpen}
        editingContact={editingContact}
        onClose={() => {
          setFormOpen(false);
          setEditingContact(null);
        }}
        onSave={handleSaveContact}
      />

      <PermissionDialog
        open={uiState.permissionStatus === 'prompt'}
        onAllow={grantPermission}
        onDeny={denyPermission}
      />
    </GlassCanvas>
  );
}

export default App;
