// Small building blocks shared by the dashboard modules, styled as in the design prototype.
import { Ic } from '@/Components/Site/Ic';
import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import { ButtonHTMLAttributes, InputHTMLAttributes, PropsWithChildren, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

export function useCanEdit() {
    const role = usePage<PageProps>().props.auth.user?.role;
    return role === 'owner' || role === 'editor';
}

export function useIsOwner() {
    return usePage<PageProps>().props.auth.user?.role === 'owner';
}

export function Card({ children, className = '', title, aside }: PropsWithChildren<{ className?: string; title?: ReactNode; aside?: ReactNode }>) {
    return (
        <section className={`flex flex-col gap-3 rounded-[14px] border border-navy/[0.07] bg-white p-[22px] ${className}`}>
            {(title || aside) && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {title && <h2 className="m-0 font-display text-[17px] font-semibold">{title}</h2>}
                    {aside}
                </div>
            )}
            {children}
        </section>
    );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'dark' | 'ghost' | 'danger'; icon?: string; small?: boolean };

export function Btn({ variant = 'primary', icon, small, className = '', children, ...rest }: BtnProps) {
    const tone = {
        primary: 'border-0 bg-teal text-white',
        dark: 'border-0 bg-navy text-white',
        ghost: 'border border-navy/[0.14] bg-white text-navy',
        danger: 'border-0 bg-danger text-white',
    }[variant];
    return (
        <button
            type="button"
            {...rest}
            className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-45 ${small ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-[13px]'} ${tone} ${className}`}
        >
            {icon && <Ic name={icon} size={small ? 13 : 14} invert={variant !== 'ghost'} />}
            {children}
        </button>
    );
}

export function Field({ label, hint, error, children, className = '' }: PropsWithChildren<{ label: string; hint?: ReactNode; error?: string; className?: string }>) {
    return (
        <label className={`flex flex-col gap-1.5 text-[13px] text-muted ${className}`}>
            <span className="flex items-center justify-between gap-2">
                {label}
                {hint && <span className="text-[11.5px]">{hint}</span>}
            </span>
            {children}
            {error && <span className="text-xs text-danger">{error}</span>}
        </label>
    );
}

const fieldCls = 'w-full rounded-[10px] border border-navy/[0.14] bg-field px-3 text-sm text-navy outline-none focus:border-teal focus:ring-0 disabled:opacity-60';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
    return <input {...props} className={`h-10 ${fieldCls} ${props.className ?? ''}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea rows={3} {...props} className={`resize-y py-2.5 leading-normal ${fieldCls} ${props.className ?? ''}`} />;
}

export function Select({ options, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { options: (string | [string, string])[] }) {
    return (
        <select {...props} className={`h-10 ${fieldCls} ${props.className ?? ''}`}>
            {options.map((o) => {
                const [value, label] = Array.isArray(o) ? o : [o, o];
                return (
                    <option key={value} value={value}>
                        {label}
                    </option>
                );
            })}
        </select>
    );
}

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!on)}
            className={`relative h-6 w-11 shrink-0 rounded-full border-0 transition-colors disabled:opacity-50 ${on ? 'bg-teal' : 'bg-navy/20'}`}
        >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${on ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
    );
}

export function Chips<T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) {
    return (
        <div className="flex flex-wrap gap-1.5" role="tablist">
            {options.map((o) => {
                const on = o === value;
                return (
                    <button
                        key={o}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        onClick={() => onChange(o)}
                        className={`h-9 rounded-full border px-3.5 text-[13px] ${on ? 'border-navy bg-navy text-white' : 'border-navy/[0.12] bg-white text-navy'}`}
                    >
                        {o}
                    </button>
                );
            })}
        </div>
    );
}

export function StatusPill({ status }: { status: string }) {
    const live = status === 'published' || status === 'connected' || status === 'replied';
    const warn = status === 'new' || status === 'draft';
    return (
        <span
            className={`inline-flex h-6 items-center rounded-full px-2.5 text-[11.5px] capitalize ${
                live ? 'bg-mint-soft text-teal' : warn ? 'bg-[#FFF6DA] text-[#6B4E00]' : 'bg-cream text-body'
            }`}
        >
            {status}
        </span>
    );
}

export function Empty({ icon = 'inbox', children }: PropsWithChildren<{ icon?: string }>) {
    return (
        <div className="flex flex-col items-center gap-2 rounded-[14px] border border-dashed border-navy/[0.14] p-8 text-center text-sm text-muted">
            <Ic name={icon} size={22} />
            {children}
        </div>
    );
}

/** Right-hand slide-over panel, as the prototype's editor. */
export function Drawer({ open, onClose, title, kicker, footer, children }: PropsWithChildren<{ open: boolean; onClose: () => void; title: string; kicker?: string; footer?: ReactNode }>) {
    if (!open) return null;
    return (
        <div onClick={onClose} className="fixed inset-0 z-[80] bg-navy/25">
            <aside
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="absolute bottom-0 right-0 top-0 flex w-[min(100%,640px)] flex-col bg-cream shadow-[-20px_0_60px_-30px_rgba(13,21,44,0.4)]"
            >
                <div className="flex items-center gap-2.5 border-b border-navy/[0.08] bg-white px-[18px] py-3.5">
                    <span className="flex min-w-0 flex-1 flex-col">
                        {kicker && <span className="text-[11.5px] text-muted">{kicker}</span>}
                        <span className="truncate font-display text-[17px] font-semibold">{title}</span>
                    </span>
                    <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-[10px] border border-navy/[0.12] bg-white">
                        <Ic name="x" size={16} />
                    </button>
                </div>
                <div className="flex flex-1 flex-col gap-4 overflow-auto p-[18px]">{children}</div>
                {footer && <div className="flex justify-end gap-2 border-t border-navy/[0.08] bg-white px-[18px] py-3">{footer}</div>}
            </aside>
        </div>
    );
}

export function Confirm({ open, title, body, onCancel, onConfirm, confirmLabel = 'Delete' }: { open: boolean; title: string; body: string; onCancel: () => void; onConfirm: () => void; confirmLabel?: string }) {
    if (!open) return null;
    return (
        <div onClick={onCancel} className="fixed inset-0 z-[90] grid place-items-center bg-navy/25 p-4">
            <div onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true" aria-label={title} className="flex w-full max-w-[420px] flex-col gap-3 rounded-[14px] bg-white p-6">
                <h2 className="m-0 font-display text-lg font-semibold">{title}</h2>
                <p className="m-0 text-sm leading-relaxed text-body">{body}</p>
                <div className="mt-2 flex justify-end gap-2">
                    <Btn variant="ghost" onClick={onCancel}>
                        Cancel
                    </Btn>
                    <Btn variant="danger" onClick={onConfirm}>
                        {confirmLabel}
                    </Btn>
                </div>
            </div>
        </div>
    );
}
