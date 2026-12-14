// Helpers shared by my dashboard modules (Pages, Content, Media, Inquiries, Overview).
import { Ic } from '@/Components/Site/Ic';
import type { RequestPayload } from '@inertiajs/core';
import { ReactNode } from 'react';

/** Lowercase, hyphenated slug as the controllers validate it (`^[a-z0-9]+(?:-[a-z0-9]+)*$`). */
export function slugify(s: string): string {
    return s
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80)
        .replace(/-+$/g, '');
}

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** JSON-shaped records (arbitrary content data) as an Inertia request payload. */
export const payload = (x: unknown) => x as RequestPayload;

/** Query string of an Inertia page url (`usePage().url`), safe during SSR. */
export function queryOf(url: string): URLSearchParams {
    const i = url.indexOf('?');
    return new URLSearchParams(i === -1 ? '' : url.slice(i + 1));
}

/** Drop the query string from the address bar without a visit (after acting on e.g. `?new=1`). */
export function stripQuery() {
    if (typeof window === 'undefined' || !window.location.search) return;
    window.history.replaceState(window.history.state, '', window.location.pathname);
}

export function bytes(n: number | null | undefined): string {
    if (!n) return '—';
    return n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`;
}

/** Square 32px icon button used in tables and cards. */
export function IconBtn({ icon, label, onClick, disabled, title, pressed, href }: { icon: string; label: string; onClick?: () => void; disabled?: boolean; title?: string; pressed?: boolean; href?: string }) {
    const cls = 'grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy/10 bg-white transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40';
    if (href)
        return (
            <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={title ?? label} className={cls}>
                <Ic name={icon} size={14} />
            </a>
        );
    return (
        <button type="button" onClick={onClick} aria-label={label} title={title ?? label} disabled={disabled} aria-pressed={pressed} className={cls}>
            <Ic name={icon} size={14} />
        </button>
    );
}

/** Segmented tabs, as the prototype's page/collection tabs (white pill group, navy selected). */
export function Segmented<T extends string>({ options, value, onChange, render }: { options: T[]; value: T; onChange: (v: T) => void; render?: (v: T) => ReactNode }) {
    return (
        <div role="tablist" className="flex max-w-full overflow-x-auto rounded-[10px] border border-navy/[0.08] bg-white p-[3px]">
            {options.map((o) => (
                <button
                    key={o}
                    type="button"
                    role="tab"
                    aria-selected={o === value}
                    onClick={() => onChange(o)}
                    className={`flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border-0 px-3 text-[13px] ${o === value ? 'bg-navy text-white' : 'bg-transparent text-navy'}`}
                >
                    {render ? render(o) : o}
                </button>
            ))}
        </div>
    );
}

/** Filter chip with a count, as the prototype's media filters. */
export function CountChip({ label, n, on, onClick }: { label: string; n?: number; on: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            aria-pressed={on}
            onClick={onClick}
            className={`h-[34px] whitespace-nowrap rounded-full border px-3 text-[12.5px] capitalize ${on ? 'border-navy bg-navy text-white' : 'border-navy/[0.12] bg-white text-navy'}`}
        >
            {label}
            {n !== undefined && ` · ${n}`}
        </button>
    );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
    return (
        <label className="flex h-10 w-full max-w-[340px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3">
            <Ic name="search" size={15} />
            <input
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] text-navy outline-none focus:ring-0"
            />
        </label>
    );
}

/** Editor tabs inside a Drawer (underlined, as in the prototype's slide-over). */
export function EditorTabs<T extends string>({ tabs, value, onChange }: { tabs: [T, string][]; value: T; onChange: (v: T) => void }) {
    return (
        <div role="tablist" className="-mx-[18px] -mt-[18px] flex gap-1 overflow-x-auto border-b border-navy/[0.08] bg-white px-[18px] pt-1">
            {tabs.map(([k, label]) => (
                <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={k === value}
                    onClick={() => onChange(k)}
                    className={`-mb-px h-10 shrink-0 border-0 border-b-2 bg-transparent px-3 text-[13.5px] ${k === value ? 'border-teal text-navy' : 'border-transparent text-muted'}`}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

/** Image path field with a thumbnail preview (object-contain on cream, never cropped). */
export function ImagePreview({ src, size = 56 }: { src: string; size?: number }) {
    return (
        <span className="grid shrink-0 place-items-center overflow-hidden rounded-lg border border-navy/[0.08] bg-cream" style={{ width: size, height: size }}>
            {src ? <img src={src} alt="" className="h-full w-full object-contain p-1" /> : <Ic name="image-off" size={16} />}
        </span>
    );
}
