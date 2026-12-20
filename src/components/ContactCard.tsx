import React from 'react';
import { Phone, Mail, Star, ChevronRight } from 'lucide-react';
import {
  Contact,
  getInitials,
  getPrimaryEmail,
  getPrimaryPhone,
} from '../domain/contact';

interface ContactCardProps {
  contact: Contact;
  isFavourite: boolean;
  onToggleFavourite: (contact: Contact) => void;
  onShowDetails: (contact: Contact) => void;
  onComposeEmail: (contact: Contact) => void;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  isFavourite,
  onToggleFavourite,
  onShowDetails,
  onComposeEmail,
}) => {
  const displayName = contact.name.trim() || 'Unnamed contact';
  const primaryPhone = getPrimaryPhone(contact.phoneNumber);
  const primaryEmail = getPrimaryEmail(contact.email);
  const displayPhone = primaryPhone ?? 'No phone number';
  const displayEmail = primaryEmail ?? 'No email address';
  const hasEmail = primaryEmail !== null;

  return (
    <article className="mb-3 rounded-[22px] bg-[#F2FFFFFF] p-4 shadow-[0_5px_18px_rgba(32,41,68,0.08)] transition hover:shadow-[0_8px_24px_rgba(32,41,68,0.11)]">
      <div className="flex items-start gap-[14px]">
        <div
          className="flex h-[56px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white text-base font-bold"
          style={{
            backgroundColor: contact.avatarBg ?? '#E7ECFF',
            color: contact.avatarFg ?? '#4659B5',
          }}
        >
          {contact.photoUrl ? (
            <img
              src={contact.photoUrl}
              alt={`${displayName} photo`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{getInitials(displayName)}</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[16px] font-bold text-[#202944]">
                {displayName}
              </h2>
              <p className="mt-0.5 truncate text-[13px] text-[#66718D]">{displayPhone}</p>
              <p className="mt-0.5 truncate text-[12px] text-[#8993AA]">{displayEmail}</p>
            </div>

            <button
              type="button"
              aria-label={isFavourite ? `Remove ${displayName} from favourites` : `Save ${displayName} to favourites`}
              aria-pressed={isFavourite}
              onClick={() => onToggleFavourite(contact)}
              className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition ${
                isFavourite
                  ? 'bg-[#E3E9FF] text-[#6278D8]'
                  : 'bg-[#EEF1FA] text-[#8993AA] hover:bg-[#E2E7F7] hover:text-[#6278D8]'
              }`}
            >
              <Star
                className={`h-4 w-4 ${isFavourite ? 'fill-[#6278D8] text-[#6278D8]' : ''}`}
              />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {primaryPhone ? (
              <a
                href={`tel:${primaryPhone}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-[#EEF1FA] px-3 text-[12px] font-medium text-[#202944] transition hover:bg-[#E2E7F7]"
              >
                <Phone className="h-3.5 w-3.5 text-[#6278D8]" />
                <span>Call</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex h-8 cursor-not-allowed items-center gap-1.5 rounded-[10px] bg-[#EEF1FA] px-3 text-[12px] font-medium text-[#202944] opacity-45"
              >
                <Phone className="h-3.5 w-3.5 text-[#6278D8]" />
                <span>Call</span>
              </button>
            )}

            <button
              type="button"
              disabled={!hasEmail}
              onClick={() => hasEmail && onComposeEmail(contact)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-[#EEF1FA] px-3 text-[12px] font-medium text-[#202944] transition ${
                hasEmail ? 'cursor-pointer hover:bg-[#E2E7F7]' : 'cursor-not-allowed opacity-45'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-[#6278D8]" />
              <span>Email</span>
            </button>

            <button
              type="button"
              onClick={() => onShowDetails(contact)}
              className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-[10px] bg-[#E7ECFF] px-3 text-[12px] font-semibold text-[#4659B5] transition hover:bg-[#DCE4FF]"
            >
              <span>Details</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
