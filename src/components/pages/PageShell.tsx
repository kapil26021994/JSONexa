import React, { useEffect, useRef } from 'react';

interface PageShellProps {
  title: string;
  subtitle: string;
  eyebrow: string;
  children: React.ReactNode;
}

export const PageShell: React.FC<PageShellProps> = ({
  title,
  subtitle,
  eyebrow,
  children,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [title]);

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto bg-[#FAF8F5] dark:bg-[#121214] text-[#18181B] dark:text-[#FAFAFA] transition-colors"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
        {/* Page Hero Heading */}
        <header className="space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#C81E3D] dark:text-[#FB7185]">
            {eyebrow}
          </p>
          <h1
            className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#18181B] dark:text-[#FAFAFA]"
            style={{ textWrap: 'balance' }}
          >
            {title}
          </h1>
          <p className="text-base sm:text-lg text-[#52525B] dark:text-[#D4D4D8] leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        </header>

        {/* Page Body */}
        <div className="space-y-8">{children}</div>
      </div>
    </div>
  );
};
