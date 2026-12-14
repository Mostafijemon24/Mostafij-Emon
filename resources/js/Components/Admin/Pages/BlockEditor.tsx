// Block editor for page bodies (p / h2 / ul) and article bodies (+ tip / faq).
// Stored shapes: ['p', text] · ['h2', text] · ['ul', string[]] · ['tip', text] · ['faq', [[question, answer], …]].
import { Input, Textarea } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import { IconBtn } from './shared';

export type Block = [string, unknown];
export type BlockType = 'p' | 'h2' | 'ul' | 'tip' | 'faq';

const META: Record<BlockType, { label: string; icon: string }> = {
    p: { label: 'Text', icon: 'pilcrow' },
    h2: { label: 'Heading', icon: 'heading-2' },
    ul: { label: 'List', icon: 'list' },
    tip: { label: 'Tip', icon: 'lightbulb' },
    faq: { label: 'FAQ', icon: 'message-circle-question' },
};

const blank = (t: BlockType): Block => (t === 'ul' ? ['ul', ['']] : t === 'faq' ? ['faq', [['', '']]] : [t, '']);

const asText = (v: unknown) => (typeof v === 'string' ? v : '');
const asList = (v: unknown) => (Array.isArray(v) ? v.map((x) => String(x ?? '')) : []);
const asFaq = (v: unknown): [string, string][] => (Array.isArray(v) ? v.map((r) => (Array.isArray(r) ? [String(r[0] ?? ''), String(r[1] ?? '')] : ['', ''])) : []);

/** Remove blocks the server would reject as empty; trims list items and FAQ rows. */
export function cleanBlocks(blocks: Block[]): Block[] {
    return blocks
        .map((b): Block | null => {
            const [t, v] = b;
            if (t === 'ul') {
                const items = asList(v).map((s) => s.trim()).filter(Boolean);
                return items.length ? ['ul', items] : null;
            }
            if (t === 'faq') {
                const rows = asFaq(v)
                    .map(([q, a]) => [q.trim(), a.trim()] as [string, string])
                    .filter(([q, a]) => q || a);
                return rows.length ? ['faq', rows] : null;
            }
            if (t === 'p' || t === 'h2' || t === 'tip') return asText(v).trim() ? [t, asText(v)] : null;
            return b; // unknown block types are kept untouched
        })
        .filter((b): b is Block => b !== null);
}

export function BlockEditor({ blocks, onChange, types, disabled }: { blocks: Block[]; onChange: (b: Block[]) => void; types: BlockType[]; disabled?: boolean }) {
    const set = (i: number, v: unknown) => onChange(blocks.map((b, k) => (k === i ? [b[0], v] : b)));
    const move = (i: number, d: number) => {
        const j = i + d;
        if (j < 0 || j >= blocks.length) return;
        const next = [...blocks];
        [next[i], next[j]] = [next[j], next[i]];
        onChange(next);
    };

    return (
        <div className="flex flex-col gap-2">
            <span className="text-[13px] text-muted">Content blocks</span>
            {blocks.length === 0 && <span className="rounded-[10px] border border-dashed border-navy/[0.14] p-4 text-center text-[13px] text-muted">No blocks yet — add one below.</span>}
            {blocks.map((b, i) => {
                const [t, v] = b;
                const meta = META[t as BlockType];
                return (
                    <div key={i} className="flex flex-col gap-2 rounded-[10px] border border-navy/[0.08] bg-white p-3">
                        <div className="flex items-center gap-2 text-[13px]">
                            <Ic name={meta?.icon ?? 'square'} size={15} />
                            <span className="flex-1 font-medium">{meta?.label ?? `“${t}” block`}</span>
                            <IconBtn icon="chevron-up" label="Move block up" onClick={() => move(i, -1)} disabled={disabled || i === 0} />
                            <IconBtn icon="chevron-down" label="Move block down" onClick={() => move(i, 1)} disabled={disabled || i === blocks.length - 1} />
                            <IconBtn icon="x" label="Remove block" onClick={() => onChange(blocks.filter((_, k) => k !== i))} disabled={disabled} />
                        </div>
                        {(t === 'p' || t === 'tip') && <Textarea aria-label={meta.label} rows={t === 'p' ? 4 : 2} value={asText(v)} onChange={(e) => set(i, e.target.value)} disabled={disabled} />}
                        {t === 'h2' && <Input aria-label="Heading" value={asText(v)} onChange={(e) => set(i, e.target.value)} disabled={disabled} />}
                        {t === 'ul' && (
                            <>
                                <Textarea aria-label="List items, one per line" rows={4} value={asList(v).join('\n')} onChange={(e) => set(i, e.target.value.split('\n'))} disabled={disabled} />
                                <span className="text-[11.5px] text-muted">One item per line.</span>
                            </>
                        )}
                        {t === 'faq' && <FaqRows rows={asFaq(v)} onChange={(r) => set(i, r)} disabled={disabled} />}
                        {!meta && <span className="text-[12px] text-muted">This block type cannot be edited here; it is kept as it is.</span>}
                    </div>
                );
            })}
            <div className="flex flex-wrap gap-1.5">
                {types.map((t) => (
                    <button
                        key={t}
                        type="button"
                        disabled={disabled}
                        onClick={() => onChange([...blocks, blank(t)])}
                        className="flex h-8 items-center gap-1.5 rounded-full border border-dashed border-navy/25 bg-transparent px-2.5 text-xs disabled:opacity-45"
                    >
                        <Ic name={META[t].icon} size={13} />
                        Add {META[t].label.toLowerCase()}
                    </button>
                ))}
            </div>
        </div>
    );
}

function FaqRows({ rows, onChange, disabled }: { rows: [string, string][]; onChange: (r: [string, string][]) => void; disabled?: boolean }) {
    const set = (i: number, j: 0 | 1, s: string) => onChange(rows.map((r, k) => (k === i ? ((j === 0 ? [s, r[1]] : [r[0], s]) as [string, string]) : r)));
    return (
        <div className="flex flex-col gap-2">
            {rows.map(([q, a], i) => (
                <div key={i} className="flex flex-col gap-1.5 rounded-lg bg-cream p-2.5">
                    <div className="flex items-center gap-2">
                        <Input aria-label={`Question ${i + 1}`} placeholder="Question" value={q} onChange={(e) => set(i, 0, e.target.value)} disabled={disabled} />
                        <IconBtn icon="x" label={`Remove question ${i + 1}`} onClick={() => onChange(rows.filter((_, k) => k !== i))} disabled={disabled} />
                    </div>
                    <Textarea aria-label={`Answer ${i + 1}`} placeholder="Answer" rows={2} value={a} onChange={(e) => set(i, 1, e.target.value)} disabled={disabled} />
                </div>
            ))}
            <button type="button" disabled={disabled} onClick={() => onChange([...rows, ['', '']])} className="flex h-8 items-center gap-1.5 self-start rounded-full border border-dashed border-navy/25 bg-transparent px-2.5 text-xs disabled:opacity-45">
                <Ic name="plus" size={13} />
                Add question
            </button>
        </div>
    );
}
