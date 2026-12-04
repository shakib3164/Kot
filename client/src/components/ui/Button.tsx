import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'throw';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  children?: ReactNode;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    'bg-[#F4D35E] text-[#1F2421] border-[#8B5A2B] shadow-[0_4px_0_0_#B8921E] hover:shadow-[0_5px_0_0_#B8921E] active:shadow-[0_1px_0_0_#B8921E]',
  secondary:
    'bg-[#FFFDF7] text-[#1F2421] border-[#8B5A2B] shadow-[0_4px_0_0_#8B5A2B] hover:shadow-[0_5px_0_0_#8B5A2B] active:shadow-[0_1px_0_0_#8B5A2B]',
  success:
    'bg-[#2E8B57] text-white border-[#1D5E3A] shadow-[0_4px_0_0_#1D5E3A] hover:shadow-[0_5px_0_0_#1D5E3A] active:shadow-[0_1px_0_0_#1D5E3A]',
  danger:
    'bg-[#D64545] text-white border-[#982929] shadow-[0_4px_0_0_#982929] hover:shadow-[0_5px_0_0_#982929] active:shadow-[0_1px_0_0_#982929]',
  throw:
    'bg-[#F4D35E] text-[#1F2421] border-[#8B5A2B] shadow-[0_6px_0_0_#B8921E] hover:shadow-[0_7px_0_0_#B8921E] active:shadow-[0_1px_0_0_#B8921E]',
};

const SIZE_CLASSES: Readonly<Record<ButtonSize, string>> = {
  sm: 'min-h-[44px] px-3 py-1.5 text-sm',
  md: 'min-h-[44px] px-4 py-2 text-base',
  lg: 'min-h-[56px] px-6 py-3 text-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  disabled = false,
  type = 'button',
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl border-2 font-semibold select-none transition-all duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2F]';
  const motion = disabled
    ? 'opacity-55 cursor-not-allowed'
    : 'cursor-pointer hover:-translate-y-[1px] active:translate-y-[3px]';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${motion} ${className}`.trim()}
      {...rest}
    >
      {icon ? <span className="inline-flex shrink-0 items-center">{icon}</span> : null}
      {children ? <span>{children}</span> : null}
    </button>
  );
}
