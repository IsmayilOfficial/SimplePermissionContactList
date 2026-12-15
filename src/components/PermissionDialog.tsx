import React from 'react';
import { Users } from 'lucide-react';

interface PermissionDialogProps {
  open: boolean;
  onAllow: () => void;
  onDeny: () => void;
}

export const PermissionDialog: React.FC<PermissionDialogProps> = ({
  open,
  onAllow,
  onDeny,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="permission-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202944]/40 p-5 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-[360px] rounded-[24px] bg-white p-6 text-center shadow-[0_18px_40px_rgba(32,41,68,0.22)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E7ECFF] text-[#6278D8]">
          <Users className="h-6 w-6" />
        </div>

        <h2
          id="permission-dialog-title"
          className="mt-4 text-[18px] font-bold text-[#202944]"
        >
          Allow People to access your contacts?
        </h2>

        <p className="mt-2 text-[13px] leading-relaxed text-[#66718D]">
          Contact data stays on this device so you can browse, search, call, email, and star
          your favourites.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onAllow}
            className="h-11 w-full cursor-pointer rounded-[14px] text-[14px] font-semibold text-white transition hover:opacity-95"
            style={{
              background: 'linear-gradient(90deg, #7187E8 0%, #586FD0 100%)',
            }}
          >
            Allow
          </button>
          <button
            type="button"
            onClick={onDeny}
            className="h-11 w-full cursor-pointer rounded-[14px] bg-[#EEF1FA] text-[14px] font-semibold text-[#202944] transition hover:bg-[#E2E7F7]"
          >
            Don&apos;t allow
          </button>
        </div>
      </div>
    </div>
  );
};
