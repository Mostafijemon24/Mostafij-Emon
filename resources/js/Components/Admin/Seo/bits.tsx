// Small pieces shared by the SEO, Schema, AI search and Technical SEO modules.
import { Ic } from '@/Components/Site/Ic';
import { scoreColor } from '@/lib/seoChecks';
import { ReactNode, useEffect, useState } from 'react';

/** Conic score ring, as the prototype's page list and analysis header. */
export function ScoreRing({ score, size = 36, inner = 28, text = 'text-[10.5px]' }: { score: number; size?: number; inner?: number; text?: string }) {
    return (
        <span
            className="grid shrink-0 place-items-center rounded-full"
            style={{ width: size, height: size, background: `conic-gradient(${scoreColor(score)} ${score * 3.6}deg, #F4F5F8 0)` }}
            aria-label={`Score ${score} out of 100`}
        >
            <span className={`grid place-items-center rounded-full bg-white ${text}`} style={{ width: inner, height: inner }}>
                {score}
            </span>
        </span>
    );
}

export type CheckItem = { ok: boolean; label: ReactNode; level?: 'ok' | 'warn' | 'error' };

/** Bordered checklist rows with a pass / warning icon. */
export function CheckList({ items, compact }: { items: CheckItem[]; compact?: boolean }) {
    return (
        <ul className="m-0 flex list-none flex-col p-0">
            {items.map((c, i) => {
                const level = c.level ?? (c.ok ? 'ok' : 'warn');
                return (
                    <li key={i} className={`flex items-start gap-2.5 border-t border-navy/[0.06] leading-normal ${compact ? 'py-1.5 text-[13px]' : 'py-1.5 text-[13.5px]'}`}>
                        <Ic name={level === 'ok' ? 'circle-check' : level === 'error' ? 'circle-x' : 'circle-alert'} size={16} className="mt-0.5 shrink-0" />
                        <span className="sr-only">{level === 'ok' ? 'Passed:' : level === 'error' ? 'Error:' : 'Needs attention:'}</span>
                        <span className="min-w-0">{c.label}</span>
                    </li>
                );
            })}
        </ul>
    );
}

/** Small "Copy" button that flips to "Copied" for a moment. */
export function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return;
        const t = setTimeout(() => setCopied(false), 1600);
        return () => clearTimeout(t);
    }, [copied]);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    };
    return (
        <button type="button" onClick={copy} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-navy/[0.12] bg-white px-2.5 text-xs text-navy">
            <Ic name={copied ? 'check' : 'copy'} size={13} />
            <span aria-live="polite">{copied ? 'Copied' : label}</span>
        </button>
    );
}

/** White card with a header bar and a monospace <pre> body (llms.txt, robots.txt, JSON-LD). */
export function CodePanel({ title, aside, children, maxH = 'max-h-[320px]', wrap = true }: { title: ReactNode; aside?: ReactNode; children: string; maxH?: string; wrap?: boolean }) {
    return (
        <div className="min-w-0 overflow-hidden rounded-[14px] border border-navy/[0.07] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy/[0.07] px-4 py-3">
                <span className="flex min-w-0 items-center gap-2 text-[13.5px]">{title}</span>
                {aside && <span className="flex flex-wrap items-center gap-2">{aside}</span>}
            </div>
            <pre className={`m-0 overflow-auto p-4 font-mono text-[12px] leading-[1.65] text-navy ${maxH} ${wrap ? 'whitespace-pre-wrap break-words' : ''}`}>{children}</pre>
        </div>
    );
}

/** Outline link-button that opens in a new tab. */
export function OpenLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-navy/[0.12] bg-white px-2.5 text-xs text-navy no-underline">
            <Ic name="external-link" size={13} />
            {children}
        </a>
    );
}

/** Pill-shaped segmented tabs, as the prototype's techTabs. */
export function Segmented<T extends string>({ tabs, value, onChange }: { tabs: [T, string, string][]; value: T; onChange: (v: T) => void }) {
    return (
        <div role="tablist" className="flex max-w-full flex-wrap self-start rounded-[10px] border border-navy/[0.08] bg-white p-[3px]">
            {tabs.map(([key, label, icon]) => {
                const on = key === value;
                return (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        onClick={() => onChange(key)}
                        className={`flex h-[34px] items-center gap-1.5 rounded-lg border-0 px-3 text-[13px] ${on ? 'bg-navy text-white' : 'bg-transparent text-navy'}`}
                    >
                        <Ic name={icon} size={14} invert={on} />
                        {label}
                    </button>
                );
            })}
        </div>
    );
}

/** Collect Laravel errors for an array field (e.g. "entity.same_as.2") into one message. */
export function arrayError(errors: Record<string, string | undefined>, prefix: string): string | undefined {
    const msgs = Object.entries(errors)
        .filter(([k, v]) => v && (k === prefix || k.startsWith(prefix + '.')))
        .map(([, v]) => v as string);
    return msgs.length ? Array.from(new Set(msgs)).join(' ') : undefined;
}

export const lines = (s: string) =>
    s
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
