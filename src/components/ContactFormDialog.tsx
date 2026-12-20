import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Contact, ContactInput } from '../domain/contact';

interface ContactFormDialogProps {
  open: boolean;
  editingContact: Contact | null;
  onClose: () => void;
  onSave: (input: ContactInput, existingId?: string) => Promise<void>;
}

export const ContactFormDialog: React.FC<ContactFormDialogProps> = ({
  open,
  editingContact,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(editingContact?.name ?? '');
    setPhoneNumber(editingContact?.phoneNumber ?? '');
    setEmail(editingContact?.email ?? '');
    setError(null);
    setIsSaving(false);
  }, [open, editingContact]);

  if (!open) return null;

  const isEditing = editingContact !== null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a contact name.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await onSave(
        {
          name: trimmedName,
          phoneNumber,
          email,
        },
        editingContact?.id
      );
      onClose();
    } catch {
      setError('Could not save contact. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202944]/40 p-5 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[400px] rounded-[26px] bg-white p-6 shadow-[0_20px_48px_rgba(32,41,68,0.22)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="contact-form-title" className="text-[20px] font-bold text-[#202944]">
            {isEditing ? 'Edit contact' : 'New contact'}
          </h2>
          <button
            type="button"
            aria-label="Close form"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#EEF1FA] text-[#66718D] transition hover:bg-[#E2E7F7] hover:text-[#202944]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="contact-form-name"
              className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#66718D]"
            >
              NAME
            </label>
            <input
              id="contact-form-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="h-11 w-full rounded-[14px] border border-[#DCE4F7] bg-[#F8FAFF] px-3.5 text-[14px] text-[#202944] placeholder-[#8993AA] outline-none focus:border-[#6278D8]"
            />
          </div>

          <div>
            <label
              htmlFor="contact-form-phone"
              className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#66718D]"
            >
              PHONE NUMBERS (ONE PER LINE)
            </label>
            <textarea
              id="contact-form-phone"
              rows={2}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 202 555 0148"
              className="w-full resize-none rounded-[14px] border border-[#DCE4F7] bg-[#F8FAFF] p-3 text-[14px] text-[#202944] placeholder-[#8993AA] outline-none focus:border-[#6278D8]"
            />
          </div>

          <div>
            <label
              htmlFor="contact-form-email"
              className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#66718D]"
            >
              EMAIL ADDRESSES (ONE PER LINE)
            </label>
            <textarea
              id="contact-form-email"
              rows={2}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="w-full resize-none rounded-[14px] border border-[#DCE4F7] bg-[#F8FAFF] p-3 text-[14px] text-[#202944] placeholder-[#8993AA] outline-none focus:border-[#6278D8]"
            />
          </div>

          {error && (
            <p role="alert" className="text-[13px] font-medium text-[#C53B3B]">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 flex-1 cursor-pointer rounded-[14px] bg-[#EEF1FA] text-[14px] font-semibold text-[#202944] transition hover:bg-[#E2E7F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="h-11 flex-1 cursor-pointer rounded-[14px] text-[14px] font-semibold text-white shadow-[0_4px_12px_rgba(88,111,208,0.28)] transition hover:opacity-95 disabled:opacity-60"
              style={{
                background: 'linear-gradient(90deg, #7187E8 0%, #586FD0 100%)',
              }}
            >
              {isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Add contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
