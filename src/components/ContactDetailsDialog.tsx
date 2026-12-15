import React from 'react';
import { Contact } from '../domain/contact';

interface ContactDetailsDialogProps {
  contact: Contact | null;
  onClose: () => void;
}

export const ContactDetailsDialog: React.FC<ContactDetailsDialogProps> = ({
  contact,
  onClose,
}) => {
  if (!contact) return null;

  const displayName = contact.name.trim() || 'Unnamed contact';
  const displayPhone = contact.phoneNumber.trim() || 'No phone number';
  const displayEmail = contact.email.trim() || 'No email address';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202944]/35 p-5 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] rounded-[24px] bg-white p-6 shadow-[0_18px_40px_rgba(32,41,68,0.2)]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="contact-details-title" className="text-[20px] font-bold text-[#202944]">
          Contact details
        </h2>

        <div className="mt-4 space-y-3 text-[14px] text-[#202944]">
          <p className="font-semibold">{displayName}</p>
          <div>
            <span className="text-[#66718D]">Phone: </span>
            <span className="whitespace-pre-line">{displayPhone}</span>
          </div>
          <div>
            <span className="text-[#66718D]">Email: </span>
            <span className="whitespace-pre-line break-all">{displayEmail}</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[12px] px-4 py-2 text-[14px] font-semibold text-[#4659B5] transition hover:bg-[#EEF3FF]"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
