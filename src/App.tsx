import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Contact } from './domain/contact';
import { ContactsMessage, useContactsController } from './state/useContactsController';
import { GlassCanvas } from './components/GlassCanvas';
import { ContactCard } from './components/ContactCard';
import { ContactDetailsDialog } from './components/ContactDetailsDialog';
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
    toggleFavouritesFilter,
    toggleFavourite,
    grantPermission,
    denyPermission,
    requestPermissionPrompt,
    reloadContacts,
  } = useContactsController();

  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [composeEmailTo, setComposeEmailTo] = useState<string | null>(null);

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

  return (
    <GlassCanvas>
      <header className="pt-7">
        <h1 className="text-[30px] font-bold tracking-tight text-[#202944]">Your people</h1>
        <p className="mt-1 text-[14px] text-[#66718D]">
          All your connections, in one place
        </p>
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

      <div className="mt-[10px] flex items-center justify-between">
        <button
          type="button"
          onClick={toggleFavouritesFilter}
          className={`inline-flex h-10 cursor-pointer items-center rounded-[12px] px-3.5 text-[14px] font-medium transition ${
            uiState.showFavouritesOnly
              ? 'bg-[#6278D8] text-white shadow-xs'
              : 'bg-[#E7ECFF] text-[#202944] hover:bg-[#DCE4FF]'
          }`}
        >
          {uiState.showFavouritesOnly ? 'Show all' : '★ Favourites'}
        </button>
      </div>

      <main className="mt-[10px] pb-5">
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
                onShowDetails={setSelectedContact}
                onComposeEmail={(item) => setComposeEmailTo(item.email)}
              />
            ))}
          </div>
        )}
      </main>

      <ContactDetailsDialog
        contact={selectedContact}
        onClose={() => setSelectedContact(null)}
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
