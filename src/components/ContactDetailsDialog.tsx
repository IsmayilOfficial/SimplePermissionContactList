import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Mail,
  Pencil,
  Phone,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  Contact,
  getInitials,
  getPrimaryEmail,
  getPrimaryPhone,
} from '../domain/contact';

interface ContactDetailsDialogProps {
  contact: Contact | null;
  isFavourite: boolean;
  onClose: () => void;
  onToggleFavourite: (contact: Contact) => void;
  onComposeEmail: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => Promise<void>;
}

export const ContactDetailsDialog: React.FC<ContactDetailsDialogProps> = ({
  contact,
  isFavourite,
  onClose,
  onToggleFavourite,
  onComposeEmail,
  onEdit,
  onDelete,
}) => {
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setCopiedField(null);
    setConfirmDelete(false);
    setIsDeleting(false);
  }, [contact?.id]);

  if (!contact) return null;

  const displayName = contact.name.trim() || 'Unnamed contact';
  const phoneLines = contact.phoneNumber
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const emailLines = contact.email
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const primaryPhone = getPrimaryPhone(contact.phoneNumber);
  const primaryEmail = getPrimaryEmail(contact.email);

  const handleCopy = async (field: 'phone' | 'email', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 1600);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(contact.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202944]/40 p-5 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[400px] rounded-[26px] bg-white p-6 shadow-[0_20px_48px_rgba(32,41,68,0.22)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            aria-pressed={isFavourite}
            onClick={() => onToggleFavourite(contact)}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition ${
              isFavourite
                ? 'bg-[#E3E9FF] text-[#4659B5]'
                : 'bg-[#EEF1FA] text-[#66718D] hover:bg-[#E2E7F7]'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                isFavourite ? 'fill-[#6278D8] text-[#6278D8]' : ''
              }`}
            />
            <span>{isFavourite ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            aria-label="Close details"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#EEF1FA] text-[#66718D] transition hover:bg-[#E2E7F7] hover:text-[#202944]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 flex flex-col items-center text-center">
          <div
            className="flex h-[74px] w-[74px] items-center justify-center overflow-hidden rounded-full border-2 border-[#EEF3FF] text-xl font-bold"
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

          <h2
            id="contact-details-title"
            className="mt-3 text-[21px] font-bold text-[#202944]"
          >
            {displayName}
          </h2>

          <div className="mt-4 flex w-full gap-2.5">
            {primaryPhone ? (
              <a
                href={`tel:${primaryPhone}`}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[14px] text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(88,111,208,0.25)] transition hover:opacity-95"
                style={{
                  background: 'linear-gradient(90deg, #7187E8 0%, #586FD0 100%)',
                }}
              >
                <Phone className="h-4 w-4" />
                <span>Call</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex h-10 flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-[14px] bg-[#EEF1FA] text-[13px] font-semibold text-[#8993AA]"
              >
                <Phone className="h-4 w-4" />
                <span>Call</span>
              </button>
            )}

            <button
              type="button"
              disabled={!primaryEmail}
              onClick={() => {
                if (!primaryEmail) return;
                onClose();
                onComposeEmail(contact);
              }}
              className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[14px] text-[13px] font-semibold transition ${
                primaryEmail
                  ? 'cursor-pointer bg-[#E7ECFF] text-[#4659B5] hover:bg-[#DCE4FF]'
                  : 'cursor-not-allowed bg-[#EEF1FA] text-[#8993AA]'
              }`}
            >
              <Mail className="h-4 w-4" />
              <span>Email</span>
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="rounded-[16px] bg-[#F4F7FF] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-[#8993AA]">
                PHONE
              </span>
              {phoneLines.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleCopy('phone', phoneLines.join('\n'))}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#4659B5] hover:underline"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="mt-1 whitespace-pre-line text-[14px] text-[#202944]">
              {phoneLines.length > 0 ? phoneLines.join('\n') : 'No phone number'}
            </p>
          </div>

          <div className="rounded-[16px] bg-[#F4F7FF] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-[#8993AA]">
                EMAIL
              </span>
              {emailLines.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleCopy('email', emailLines.join(', '))}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#4659B5] hover:underline"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="mt-1 whitespace-pre-line break-all text-[14px] text-[#202944]">
              {emailLines.length > 0 ? emailLines.join('\n') : 'No email address'}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-[#EEF1FA] pt-4">
          {confirmDelete ? (
            <div className="flex items-center justify-between gap-2 rounded-[14px] bg-[#FFF2F2] px-3.5 py-2.5">
              <span className="text-[13px] font-medium text-[#9F2D2D]">
                Delete this contact?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDelete(false)}
                  className="cursor-pointer rounded-[10px] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#66718D] transition hover:bg-[#F4F7FF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleConfirmDelete()}
                  className="cursor-pointer rounded-[10px] bg-[#D94343] px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#BF3232]"
                >
                  {isDeleting ? 'Deleting…' : 'Confirm'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(contact);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[12px] bg-[#EEF1FA] px-3.5 text-[13px] font-semibold text-[#202944] transition hover:bg-[#E2E7F7]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#6278D8]" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[12px] bg-[#FFF2F2] px-3.5 text-[13px] font-semibold text-[#C53B3B] transition hover:bg-[#FFE3E3]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
