import { Ic } from '@/Components/Site/Ic';
import { KeyboardEvent, useState } from 'react';

/** Chips with remove buttons plus an input that adds on Enter or comma. */
export default function TagInput({ id, value, onChange, disabled, placeholder, max = 30 }: { id: string; value: string[]; onChange: (v: string[]) => void; disabled?: boolean; placeholder?: string; max?: number }) {
    const [draft, setDraft] = useState('');

    const add = (raw: string) => {
        const items = raw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .filter((s, i, all) => all.indexOf(s) === i && !value.some((v) => v.toLowerCase() === s.toLowerCase()));
        if (items.length) onChange([...value, ...items].slice(0, max));
        setDraft('');
    };

    const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            add(draft);
        } else if (e.key === 'Backspace' && !draft && value.length) {
            onChange(value.slice(0, -1));
        }
    };

    return (
        <div className={`flex min-h-10 flex-wrap items-center gap-1.5 rounded-[10px] border border-navy/[0.14] bg-field px-2 py-1.5 focus-within:border-teal ${disabled ? 'opacity-60' : ''}`}>
            {value.map((t) => (
                <span key={t} className="inline-flex h-7 items-center gap-1 rounded-full bg-cream pl-2.5 pr-1 text-[12.5px] text-navy">
                    {t}
                    {!disabled && (
                        <button type="button" onClick={() => onChange(value.filter((v) => v !== t))} aria-label={`Remove ${t}`} className="grid h-5 w-5 place-items-center rounded-full border-0 bg-transparent">
                            <Ic name="x" size={12} />
                        </button>
                    )}
                </span>
            ))}
            <input
                id={id}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKey}
                onBlur={() => draft.trim() && add(draft)}
                disabled={disabled || value.length >= max}
                placeholder={value.length ? 'Add…' : placeholder}
                maxLength={80}
                className="h-7 min-w-[120px] flex-1 border-0 bg-transparent p-0 px-1 text-sm text-navy outline-none focus:ring-0"
            />
        </div>
    );
}
