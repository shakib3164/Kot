import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface ModalProps {
  open: boolean;
  title: string;
  onClose?: () => void;
  closeLabel?: string;
  headerRight?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  heightClass?: string;
}

export function Modal({
  open,
  title,
  onClose,
  closeLabel = 'Close',
  headerRight,
  children,
  footer,
  maxWidthClass = 'max-w-lg',
  heightClass = 'h-[min(580px,88vh)]',
}: ModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`notebook-paper flex w-full flex-col overflow-hidden rounded-2xl ${heightClass} ${maxWidthClass}`}
      >
        <header className="flex shrink-0 items-center justify-between gap-2 border-b-2 border-[#8B5A2B] bg-[#1E3A2F] px-4 py-3 text-[#F8F6EC]">
          <h2 className="truncate text-base font-bold sm:text-lg">{title}</h2>
          <div className="flex shrink-0 items-center gap-2">
            {headerRight}
            {onClose ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onClose}
                aria-label={closeLabel}
                icon={<X size={18} strokeWidth={2.25} />}
              />
            ) : null}
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
        {footer ? (
          <footer className="shrink-0 border-t-2 border-[#E4DEC9] bg-[#FFFDF7] px-4 py-3 sm:px-5">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}
