import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'yellow' | 'green' | 'red' | 'chalk';

export interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Readonly<Record<BadgeTone, string>> = {
  neutral: 'bg-[#F5F0E1] text-[#1F2421] border-[#8B5A2B]/40',
  yellow: 'bg-[#F4D35E] text-[#1F2421] border-[#B8921E]',
  green: 'bg-[#2E8B57] text-white border-[#1D5E3A]',
  red: 'bg-[#D64545] text-white border-[#982929]',
  chalk: 'bg-[#1E3A2F] text-[#F8F6EC] border-[#8B5A2B]',
};

export function Badge({ tone = 'neutral', icon, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {icon ? <span className="inline-flex shrink-0 items-center">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
