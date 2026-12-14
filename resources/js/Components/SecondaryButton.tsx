import { ButtonHTMLAttributes } from 'react';

export default function SecondaryButton({ type = 'button', className = '', disabled, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            type={type}
            className={`inline-flex h-11 items-center justify-center rounded-full border border-navy/20 bg-white px-6 text-[13px] font-medium tracking-[0.06em] text-navy transition-colors hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 ${disabled ? 'opacity-50' : ''} ${className}`}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
