import React from 'react';

interface GlassCanvasProps {
  children: React.ReactNode;
}

export const GlassCanvas: React.FC<GlassCanvasProps> = ({ children }) => {
  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        background: 'linear-gradient(135deg, #F4F7FF 0%, #EAF0FF 50%, #F8F4FF 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-16 -right-16 h-[220px] w-[220px] rounded-full"
        style={{ backgroundColor: 'rgba(220, 231, 255, 0.34)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-20 -left-20 h-[260px] w-[260px] rounded-full"
        style={{ backgroundColor: 'rgba(217, 208, 255, 0.27)' }}
      />
      <div className="relative z-10 mx-auto w-full max-w-[540px] px-[18px] pb-8">
        {children}
      </div>
    </div>
  );
};
