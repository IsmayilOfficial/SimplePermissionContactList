import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

interface WriteEmailViewProps {
  initialRecipient: string;
  onBack: () => void;
}

export const WriteEmailView: React.FC<WriteEmailViewProps> = ({
  initialRecipient,
  onBack,
}) => {
  const [recipient, setRecipient] = useState(
    initialRecipient
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean)
      .join(', ')
  );
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleContinue = (event: React.FormEvent) => {
    event.preventDefault();
    const addresses = recipient
      .split(/[,;]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .join(',');

    const params = new URLSearchParams();
    if (subject.trim()) params.set('subject', subject.trim());
    if (message.trim()) params.set('body', message.trim());

    const queryString = params.toString();
    const mailtoUrl = `mailto:${encodeURIComponent(addresses).replace(/%2C/g, ',')}${
      queryString ? `?${queryString}` : ''
    }`;

    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.click();

    setFeedback(
      addresses
        ? `Opening email app for ${addresses}...`
        : 'Opening your default email app...'
    );
  };

  return (
    <div className="pt-6 pb-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] bg-[#EFFFFFFF] px-3 py-2 text-[13px] font-semibold text-[#4659B5] shadow-xs transition hover:bg-white"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back</span>
      </button>

      <h1 className="text-[28px] font-bold tracking-tight text-[#202944]">Write an email</h1>
      <p className="mt-1.5 mb-7 text-[14px] text-[#66718D]">
        A thoughtful message starts here.
      </p>

      <form onSubmit={handleContinue} className="space-y-[22px]">
        <div>
          <label
            htmlFor="recipientEt"
            className="mb-2 block text-[12px] font-bold tracking-wide text-[#66718D]"
          >
            TO
          </label>
          <input
            id="recipientEt"
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="name@example.com"
            className="h-[54px] w-full rounded-[16px] border border-white/75 bg-[#EFFFFFFF] px-4 text-[15px] text-[#202944] placeholder-[#8993AA] outline-none focus:border-[#6278D8]"
          />
        </div>

        <div>
          <label
            htmlFor="subjectEt"
            className="mb-2 block text-[12px] font-bold tracking-wide text-[#66718D]"
          >
            SUBJECT
          </label>
          <input
            id="subjectEt"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="What is this about?"
            className="h-[54px] w-full rounded-[16px] border border-white/75 bg-[#EFFFFFFF] px-4 text-[15px] text-[#202944] placeholder-[#8993AA] outline-none focus:border-[#6278D8]"
          />
        </div>

        <div>
          <label
            htmlFor="messageEt"
            className="mb-2 block text-[12px] font-bold tracking-wide text-[#66718D]"
          >
            MESSAGE
          </label>
          <textarea
            id="messageEt"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message..."
            className="h-[180px] w-full resize-y rounded-[16px] border border-white/75 bg-[#EFFFFFFF] p-4 text-[15px] text-[#202944] placeholder-[#8993AA] outline-none focus:border-[#6278D8]"
          />
        </div>

        <button
          type="submit"
          className="mt-1 h-[54px] w-full cursor-pointer rounded-[18px] text-[15px] font-bold text-white shadow-[0_6px_16px_rgba(88,111,208,0.28)] transition hover:opacity-95"
          style={{
            background: 'linear-gradient(90deg, #7187E8 0%, #586FD0 100%)',
          }}
        >
          Continue to email app
        </button>

        {feedback && (
          <p className="text-center text-[13px] text-[#66718D]" role="status">
            {feedback}
          </p>
        )}
      </form>
    </div>
  );
};
