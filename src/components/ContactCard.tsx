import React from 'react';
import { Phone, Mail, Star, Info } from 'lucide-react';
import { Contact, getInitials, getPrimaryPhone } from '../domain/contact';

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
  const displayPhone = contact.phoneNumber.trim() || 'No phone number';
  const displayEmail = contact.email.trim() || 'No email address';
  const primaryPhone = getPrimaryPhone(contact.phoneNumber);
  const hasEmail = contact.email.trim().length > 0;

  return (
    <article className="mb-3 rounded-[22px] bg-[#F2FFFFFF] p-4 shadow-[0_5px_18px_rgba(32,41,68,0.08)]">
      <div className="flex items-center">
        <div
          className="flex h-[58px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white text-base font-bold"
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

        <div className="ml-[14px] min-w-0 flex-1">
          <h2 className="truncate text-[16px] font-bold text-[#202944]">{displayName}</h2>
          <p className="mt-1 truncate text-[13px] text-[#66718D]">{displayPhone}</p>
          <p className="mt-0.5 truncate text-[12px] text-[#8993AA]">{displayEmail}</p>

          <div className="mt-[10px] flex flex-wrap gap-1.5">
            {primaryPhone ? (
              <a
                href={`tel:${primaryPhone}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#EEF1FA] px-3 text-[12px] font-medium text-[#202944] transition hover:bg-[#E2E7F7]"
              >
                <Phone className="h-3.5 w-3.5 text-[#6278D8]" />
                <span>Call</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-[10px] bg-[#EEF1FA] px-3 text-[12px] font-medium text-[#202944] opacity-50"
              >
                <Phone className="h-3.5 w-3.5 text-[#6278D8]" />
                <span>Call</span>
              </button>
            )}

            <button
              type="button"
              disabled={!hasEmail}
              onClick={() => hasEmail && onComposeEmail(contact)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#EEF1FA] px-3 text-[12px] font-medium text-[#202944] transition ${
                hasEmail ? 'cursor-pointer hover:bg-[#E2E7F7]' : 'cursor-not-allowed opacity-50'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-[#6278D8]" />
              <span>Email</span>
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFavourite(contact)}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[12px] font-medium transition ${
                isFavourite
                  ? 'bg-[#E3E9FF] text-[#4659B5]'
                  : 'bg-[#EEF1FA] text-[#202944] hover:bg-[#E2E7F7]'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${
                  isFavourite ? 'fill-[#6278D8] text-[#6278D8]' : 'text-[#66718D]'
                }`}
              />
              <span>{isFavourite ? '★ Saved' : '☆ Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => onShowDetails(contact)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#EEF1FA] px-3 text-[12px] font-medium text-[#202944] transition hover:bg-[#E2E7F7]"
            >
              <Info className="h-3.5 w-3.5 text-[#6278D8]" />
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
