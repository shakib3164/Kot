import type { ReactNode } from 'react';

export interface PaperCardProps {
  title?: string;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function PaperCard({ title, headerRight, children, className = '' }: PaperCardProps) {
  return (
    <section className={`notebook-paper overflow-hidden rounded-2xl ${className}`.trim()}>
      {title || headerRight ? (
        <header className="flex items-center justify-between gap-3 border-b-2 border-[#8B5A2B] bg-[#1E3A2F] px-4 py-3 text-[#F8F6EC]">
          {title ? <h2 className="text-base font-bold tracking-wide">{title}</h2> : <span />}
          {headerRight ? <div className="flex items-center gap-2">{headerRight}</div> : null}
        </header>
      ) : null}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
