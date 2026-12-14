import { IconBtn } from '@/Components/Admin/Pages/shared';
import { Btn, Card, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { router } from '@inertiajs/react';
import { KeyboardEvent, useEffect, useState } from 'react';

type NavRow = { id: number; key: string; label: string; href: string; visible: boolean; sort: number };

export default function Navigation({ items }: { items: NavRow[] }) {
    const canEdit = useCanEdit();
    const [rows, setRows] = useState<NavRow[]>(items);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [focusId, setFocusId] = useState<number | null>(null);

    useEffect(() => setRows(items), [items]);

    const dirty = JSON.stringify(rows.map(({ id, label, visible }) => [id, label, visible])) !== JSON.stringify(items.map(({ id, label, visible }) => [id, label, visible]));

    const move = (i: number, d: number) => {
        const j = i + d;
        if (j < 0 || j >= rows.length) return;
        const next = [...rows];
        [next[i], next[j]] = [next[j], next[i]];
        setRows(next);
        setFocusId(next[j].id);
    };
    const patch = (id: number, p: Partial<NavRow>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)));

    // Keep keyboard focus on the moved row's handle.
    useEffect(() => {
        if (focusId === null) return;
        document.getElementById(`nav-handle-${focusId}`)?.focus();
        setFocusId(null);
    }, [focusId]);

    const onHandleKey = (e: KeyboardEvent, i: number) => {
        if (!canEdit) return;
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            move(i, -1);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            move(i, 1);
        }
    };

    const labelError = (r: NavRow) => (!r.label.trim() ? 'A label is required.' : r.label.length > 40 ? 'At most 40 characters.' : '');
    const invalid = rows.some((r) => labelError(r));

    const save = () =>
        router.put(
            '/admin/navigation',
            { items: rows.map(({ id, label, visible }) => ({ id, label: label.trim(), visible })) },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onError: (e) => setErrors(e),
                onSuccess: () => setErrors({}),
            },
        );

    const visible = rows.filter((r) => r.visible);

    return (
        <AdminLayout
            module="navigation"
            actions={
                <>
                    <Btn variant="ghost" onClick={() => setRows(items)} disabled={!dirty || saving}>
                        Reset
                    </Btn>
                    <Btn icon="check" onClick={save} disabled={!canEdit || !dirty || invalid || saving}>
                        {saving ? 'Saving…' : 'Save menu'}
                    </Btn>
                </>
            }
        >
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-4">
                <section className="overflow-hidden rounded-[14px] border border-navy/[0.07] bg-white">
                    <div className="flex flex-col gap-0.5 px-[18px] py-3.5">
                        <h2 className="m-0 font-display text-base font-semibold">Main navigation</h2>
                        <span className="text-xs text-muted">Use the arrows, or focus a handle and press ↑ / ↓, to reorder.</span>
                    </div>
                    <ol className="m-0 list-none p-0">
                        {rows.map((n, i) => {
                            const err = labelError(n) || errors[`items.${i}.label`];
                            return (
                                <li key={n.id} className="flex items-center gap-2 border-t border-navy/[0.07] px-[18px] py-2.5" style={{ opacity: n.visible ? 1 : 0.55 }}>
                                    <button
                                        id={`nav-handle-${n.id}`}
                                        type="button"
                                        aria-label={`Reorder “${n.label}”, position ${i + 1} of ${rows.length}. Use arrow keys to move.`}
                                        onKeyDown={(e) => onHandleKey(e, i)}
                                        disabled={!canEdit}
                                        className="grid h-8 w-6 shrink-0 cursor-grab place-items-center rounded border-0 bg-transparent focus:outline focus:outline-2 focus:outline-teal disabled:cursor-default"
                                    >
                                        <Ic name="grip-vertical" size={15} />
                                    </button>
                                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                        <input
                                            value={n.label}
                                            maxLength={40}
                                            disabled={!canEdit}
                                            aria-label={`Label for ${n.href}`}
                                            aria-invalid={!!err}
                                            onChange={(e) => patch(n.id, { label: e.target.value })}
                                            className={`h-9 w-full rounded-lg border bg-field px-2.5 text-sm text-navy outline-none focus:border-teal focus:ring-0 ${err ? 'border-danger' : 'border-transparent hover:border-navy/[0.14]'}`}
                                        />
                                        <span className="truncate px-2.5 text-[11.5px] text-muted">
                                            {n.href}
                                            {err && <span className="text-danger"> · {err}</span>}
                                        </span>
                                    </span>
                                    <IconBtn icon="chevron-up" label={`Move “${n.label}” up`} onClick={() => move(i, -1)} disabled={!canEdit || i === 0} />
                                    <IconBtn icon="chevron-down" label={`Move “${n.label}” down`} onClick={() => move(i, 1)} disabled={!canEdit || i === rows.length - 1} />
                                    <IconBtn
                                        icon={n.visible ? 'eye' : 'eye-off'}
                                        label={n.visible ? `Hide “${n.label}”` : `Show “${n.label}”`}
                                        pressed={n.visible}
                                        onClick={() => patch(n.id, { visible: !n.visible })}
                                        disabled={!canEdit}
                                    />
                                </li>
                            );
                        })}
                    </ol>
                </section>

                <Card title="Live preview">
                    <div className="flex flex-wrap gap-x-3.5 gap-y-1 rounded-[10px] bg-cream px-3.5 py-3 text-[13.5px]">
                        {visible.length ? visible.map((n) => <span key={n.id}>{n.label || '…'}</span>) : <span className="text-muted">No visible items</span>}
                    </div>
                    <span className="text-[12.5px] text-muted">
                        {rows.length - visible.length > 0 ? `${rows.length - visible.length} hidden. ` : ''}Hidden items stay in the menu config but are not rendered on the public site. Links point to the built-in pages and cannot be
                        changed here.
                    </span>
                    {dirty && (
                        <span className="flex items-center gap-1.5 rounded-lg bg-[#FFF6DA] px-2.5 py-2 text-[12.5px] text-[#6B4E00]">
                            <Ic name="info" size={13} />
                            Unsaved changes — save to update the site menu.
                        </span>
                    )}
                </Card>
            </div>
        </AdminLayout>
    );
}
