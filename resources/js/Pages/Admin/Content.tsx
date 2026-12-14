import { Block, BlockEditor, cleanBlocks } from '@/Components/Admin/Pages/BlockEditor';
import { IconBtn, ImagePreview, SLUG_RE, SearchBox, payload, queryOf, slugify, stripQuery } from '@/Components/Admin/Pages/shared';
import { Btn, Confirm, Drawer, Empty, Field, Input, Select, Textarea, Toggle, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

type Type = 'articles' | 'projects' | 'products' | 'services';
type Data = Record<string, unknown>;
type Item = {
    id: number;
    slug: string;
    title: string;
    category: string | null;
    status: 'draft' | 'published';
    featured: boolean;
    sort: number;
    image: string | null;
    sub: string;
    url: string;
    updated_at: string | null;
    data: Data;
};

/** Field kinds: text inputs, multi-line text, image path with preview, Lucide icon name with preview,
 *  string[] edited one-per-line / as paragraphs / as a comma list, [icon,title,text] rows, article blocks. */
type Kind = 'text' | 'textarea' | 'date' | 'url' | 'image' | 'icon' | 'bool' | 'lines' | 'paras' | 'csv' | 'rows3' | 'blocks';
type FieldDef = { k: string; label: string; kind: Kind; hint?: string; half?: boolean };

const TYPES: Record<Type, { label: string; singular: string; icon: string; titleKey: string; fields: FieldDef[] }> = {
    articles: {
        label: 'Articles',
        singular: 'article',
        icon: 'newspaper',
        titleKey: 't',
        fields: [
            { k: 't', label: 'Title', kind: 'text' },
            { k: 'cat', label: 'Category', kind: 'text', half: true },
            { k: 'img', label: 'Image', kind: 'image', half: true },
            { k: 'date', label: 'Published', kind: 'date', half: true },
            { k: 'updated', label: 'Updated', kind: 'date', half: true },
            { k: 'ex', label: 'Excerpt', kind: 'textarea', hint: 'Shown on cards and used as the description' },
            { k: 'blocks', label: 'Body', kind: 'blocks' },
        ],
    },
    projects: {
        label: 'Projects',
        singular: 'project',
        icon: 'briefcase',
        titleKey: 'n',
        fields: [
            { k: 'n', label: 'Name', kind: 'text' },
            { k: 'ind', label: 'Industry', kind: 'text', half: true },
            { k: 'cat', label: 'Category', kind: 'text', half: true, hint: 'Healthcare · Business · Beauty & Retail · Concepts' },
            { k: 'loc', label: 'Location', kind: 'text', half: true },
            { k: 'concept', label: 'Concept project (not a live client site)', kind: 'bool', half: true },
            { k: 'url', label: 'Live URL', kind: 'url', half: true },
            { k: 'domain', label: 'Domain', kind: 'text', half: true },
            { k: 'img', label: 'Laptop mockup', kind: 'image' },
            { k: 'shot', label: 'Full screenshot', kind: 'image' },
            { k: 'photo', label: 'Photo', kind: 'image' },
            { k: 'summary', label: 'Summary', kind: 'textarea' },
            { k: 'challenge', label: 'Challenge', kind: 'textarea' },
            { k: 'approach', label: 'Approach', kind: 'textarea' },
            { k: 'feats', label: 'Features', kind: 'rows3' },
            { k: 'stack', label: 'Stack', kind: 'csv', hint: 'Comma separated' },
        ],
    },
    products: {
        label: 'Products',
        singular: 'product',
        icon: 'package',
        titleKey: 'name',
        fields: [
            { k: 'name', label: 'Name', kind: 'text' },
            { k: 'tag', label: 'Tagline', kind: 'text' },
            { k: 'cat', label: 'Category', kind: 'text', half: true },
            { k: 'icon', label: 'Icon', kind: 'icon', half: true },
            { k: 'photo', label: 'Photo', kind: 'image' },
            { k: 'desc', label: 'Short description', kind: 'textarea' },
            { k: 'long', label: 'Long description', kind: 'paras', hint: 'Separate paragraphs with a blank line' },
            { k: 'features', label: 'Features', kind: 'rows3' },
            { k: 'steps', label: 'How it works', kind: 'lines', hint: 'One step per line' },
        ],
    },
    services: {
        label: 'Services',
        singular: 'service',
        icon: 'wrench',
        titleKey: 't',
        fields: [
            { k: 't', label: 'Title', kind: 'text' },
            { k: 'short', label: 'Short description', kind: 'textarea' },
            { k: 'icon', label: 'Icon', kind: 'icon' },
            { k: 'img', label: 'Illustration', kind: 'image' },
            { k: 'photo', label: 'Photo', kind: 'image' },
            { k: 'body', label: 'Body', kind: 'paras', hint: 'Separate paragraphs with a blank line' },
            { k: 'problems', label: 'Problems it solves', kind: 'lines', hint: 'One per line' },
            { k: 'deliver', label: 'What you get', kind: 'lines', hint: 'One per line' },
            { k: 'tech', label: 'Tools & tech', kind: 'lines', hint: 'One per line' },
        ],
    },
};

type Draft = { id: number | null; slug: string; status: 'draft' | 'published'; featured: boolean; data: Data; texts: Record<string, string> };

const SEP: Partial<Record<Kind, string>> = { lines: '\n', paras: '\n\n', csv: ', ' };
const strList = (v: unknown) => (Array.isArray(v) ? v.map((x) => String(x ?? '')) : []);
const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));
type Row3 = [string, string, string];
const rows3 = (v: unknown): Row3[] => (Array.isArray(v) ? v.map((r) => (Array.isArray(r) ? [str(r[0]), str(r[1]), str(r[2])] : ['', '', ''])) : []);

function makeDraft(type: Type, id: number | null, slug: string, status: Draft['status'], featured: boolean, data: Data): Draft {
    const texts: Record<string, string> = {};
    TYPES[type].fields.forEach((f) => {
        if (SEP[f.kind]) texts[f.k] = strList(data[f.k]).join(SEP[f.kind]);
    });
    return { id, slug, status, featured, data: { ...data }, texts };
}

/** The full record to save: the original data (every key preserved) + the edited fields. */
function buildData(type: Type, d: Draft): Data {
    const out: Data = { ...d.data };
    TYPES[type].fields.forEach((f) => {
        if (f.kind === 'lines') out[f.k] = d.texts[f.k].split('\n').map((s) => s.trim()).filter(Boolean);
        if (f.kind === 'paras') out[f.k] = d.texts[f.k].split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
        if (f.kind === 'csv') out[f.k] = d.texts[f.k].split(',').map((s) => s.trim()).filter(Boolean);
        if (f.kind === 'rows3') out[f.k] = rows3(d.data[f.k]).filter((r) => r[1].trim() || r[2].trim());
        if (f.kind === 'blocks') out[f.k] = cleanBlocks((d.data[f.k] as Block[]) ?? []);
    });
    return out;
}

export default function Content({ type, types, items, template }: { type: Type; types: Type[]; items: Item[]; template: Data }) {
    const canEdit = useCanEdit();
    const { url } = usePage();
    const cfg = TYPES[type];
    const [q, setQ] = useState('');
    const [draft, setDraft] = useState<Draft | null>(null);
    const [slugTouched, setSlugTouched] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [toDelete, setToDelete] = useState<Item | null>(null);

    const isNew = !!draft && draft.id === null;
    const current = draft?.id ? items.find((i) => i.id === draft.id) ?? null : null;

    const openNew = () => {
        const { slug: _slug, ...rest } = template;
        setDraft(makeDraft(type, null, '', 'draft', false, rest));
        setSlugTouched(false);
        setErrors({});
    };
    const openEdit = (i: Item) => {
        setDraft(makeDraft(type, i.id, i.slug, i.status, i.featured, i.data));
        setSlugTouched(true);
        setErrors({});
    };

    useEffect(() => {
        if (queryOf(url).get('new') === '1') {
            if (canEdit) openNew();
            stripQuery();
        }
        // ?edit=ID opens that item's editor (from the "Edit this page" link in the site's admin bar).
        const editId = Number(queryOf(url).get('edit'));
        if (editId) {
            const it = items.find((x) => x.id === editId);
            if (it) openEdit(it);
            stripQuery();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        return s ? items.filter((i) => [i.title, i.sub, i.slug, i.category ?? ''].some((v) => v.toLowerCase().includes(s))) : items;
    }, [items, q]);

    const quick = (i: Item, body: Record<string, string | boolean>) => router.put(`/admin/content/${type}/${i.id}`, body, { preserveScroll: true, preserveState: true });

    const title = draft ? str(draft.data[cfg.titleKey]) : '';
    const slugError = (() => {
        if (!draft) return '';
        if (!draft.slug) return 'A slug is required.';
        if (!SLUG_RE.test(draft.slug)) return 'Use lowercase letters, numbers and hyphens.';
        if (items.some((i) => i.slug === draft.slug && i.id !== draft.id)) return `Another ${cfg.singular} already uses this slug.`;
        return '';
    })();

    const setData = (k: string, v: unknown) =>
        setDraft((d) => {
            if (!d) return d;
            const next = { ...d, data: { ...d.data, [k]: v } };
            if (k === cfg.titleKey && d.id === null && !slugTouched) next.slug = slugify(String(v));
            return next;
        });
    const setText = (k: string, v: string) => setDraft((d) => (d ? { ...d, texts: { ...d.texts, [k]: v } } : d));

    const save = () => {
        if (!draft) return;
        if (!title.trim()) return setErrors({ [`data.${cfg.titleKey}`]: 'A title is required.' });
        if (slugError) return;
        const body = { slug: draft.slug, status: draft.status, featured: draft.featured, data: buildData(type, draft) };
        const opts = {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onError: (e: Record<string, string>) => setErrors(e),
            onSuccess: () => setDraft(null),
        };
        if (isNew) router.post(`/admin/content/${type}`, payload(body), opts);
        else router.put(`/admin/content/${type}/${draft.id}`, payload(body), opts);
    };

    const err = (k: string) => errors[`data.${k}`];

    return (
        <AdminLayout
            module="content"
            actions={
                <Btn icon="plus" onClick={openNew} disabled={!canEdit}>
                    New {cfg.singular}
                </Btn>
            }
        >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <nav aria-label="Collections" className="flex max-w-full overflow-x-auto rounded-[10px] border border-navy/[0.08] bg-white p-[3px]">
                    {types.map((t) => {
                        const on = t === type;
                        return (
                            <Link
                                key={t}
                                href={`/admin/content/${t}`}
                                aria-current={on ? 'page' : undefined}
                                className={`flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[13px] ${on ? 'bg-navy text-white hover:text-white' : 'text-navy hover:text-navy'}`}
                            >
                                <Ic name={TYPES[t].icon} size={14} invert={on} />
                                {TYPES[t].label}
                                {on && ` · ${items.length}`}
                            </Link>
                        );
                    })}
                </nav>
                <SearchBox value={q} onChange={setQ} placeholder={`Search ${cfg.label.toLowerCase()}…`} />
            </div>

            {items.length === 0 ? (
                <Empty icon={cfg.icon}>No {cfg.label.toLowerCase()} yet.</Empty>
            ) : list.length === 0 ? (
                <Empty icon="search">Nothing matches “{q}”.</Empty>
            ) : (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-3.5">
                    {list.map((c) => {
                        const pub = c.status === 'published';
                        return (
                            <article key={c.id} className="flex flex-col overflow-hidden rounded-[14px] border border-navy/[0.07] bg-white">
                                <div className="relative aspect-[3/2] overflow-hidden border-b border-navy/[0.06] bg-cream">
                                    {c.image ? <img src={c.image} alt="" loading="lazy" className="h-full w-full object-contain p-2.5" /> : <span className="grid h-full place-items-center"><Ic name={cfg.icon} size={28} /></span>}
                                    <button
                                        type="button"
                                        aria-label={c.featured ? 'Remove from featured' : 'Mark as featured'}
                                        aria-pressed={c.featured}
                                        title={c.featured ? 'Featured' : 'Not featured'}
                                        disabled={!canEdit}
                                        onClick={() => quick(c, { featured: !c.featured })}
                                        className={`absolute right-2.5 top-2.5 grid h-[34px] w-[34px] place-items-center rounded-full border-0 disabled:cursor-default ${c.featured ? 'bg-[#F2C94C]' : 'bg-white/90'}`}
                                    >
                                        <Ic name="star" size={15} style={{ opacity: c.featured ? 1 : 0.45 }} />
                                    </button>
                                </div>
                                <div className="flex flex-1 flex-col gap-2.5 px-4 py-3.5">
                                    <button type="button" onClick={() => openEdit(c)} className="flex flex-col gap-0.5 border-0 bg-transparent p-0 text-left text-navy">
                                        <span className="text-[14.5px] font-medium leading-snug">{c.title}</span>
                                        <span className="text-xs text-muted">{c.sub || c.slug}</span>
                                    </button>
                                    <span className="mt-auto flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => quick(c, { status: pub ? 'draft' : 'published' })}
                                            disabled={!canEdit}
                                            title={pub ? 'Unpublish' : 'Publish'}
                                            className={`flex h-7 items-center gap-1.5 rounded-full border-0 px-2.5 text-xs capitalize disabled:cursor-default ${pub ? 'bg-mint-soft text-teal' : 'bg-[#FFF6DA] text-[#6B4E00]'}`}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} />
                                            {c.status}
                                        </button>
                                        <span className="flex gap-1.5">
                                            <IconBtn icon="eye" label={`View “${c.title}” on the site`} href={c.url} />
                                            <IconBtn icon="pencil" label={`Edit “${c.title}”`} onClick={() => openEdit(c)} />
                                            <IconBtn icon="trash-2" label={`Delete “${c.title}”`} onClick={() => setToDelete(c)} disabled={!canEdit} />
                                        </span>
                                    </span>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <Drawer
                open={!!draft}
                onClose={() => setDraft(null)}
                kicker={isNew ? `New ${cfg.singular}` : `${cfg.singular[0].toUpperCase()}${cfg.singular.slice(1)}`}
                title={title || `Untitled ${cfg.singular}`}
                footer={
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                        {current ? (
                            <a href={current.url} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-navy/[0.14] bg-white px-4 text-[13px] text-navy">
                                <Ic name="eye" size={14} />
                                View on site
                            </a>
                        ) : (
                            <span />
                        )}
                        <span className="flex gap-2">
                            <Btn variant="ghost" onClick={() => setDraft(null)}>
                                Cancel
                            </Btn>
                            <Btn onClick={save} disabled={!canEdit || saving || !!slugError || !title.trim()}>
                                {saving ? 'Saving…' : isNew ? `Create ${cfg.singular}` : 'Save changes'}
                            </Btn>
                        </span>
                    </div>
                }
            >
                {draft && (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <Field label="Slug" hint={current ? current.url.replace(/[^/#]+$/, '') + (draft.slug || '…') : undefined} error={slugError || errors.slug} className="sm:col-span-2">
                            <Input
                                value={draft.slug}
                                disabled={!canEdit}
                                onChange={(e) => {
                                    setSlugTouched(true);
                                    setDraft({ ...draft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') });
                                }}
                            />
                        </Field>
                        <Field label="Status" error={errors.status}>
                            <Select
                                value={draft.status}
                                disabled={!canEdit}
                                options={[
                                    ['published', 'Published'],
                                    ['draft', 'Draft'],
                                ]}
                                onChange={(e) => setDraft({ ...draft, status: e.target.value as Draft['status'] })}
                            />
                        </Field>
                        <div className="flex flex-col gap-1.5 text-[13px] text-muted">
                            Featured
                            <span className="flex h-10 items-center gap-2.5 text-navy">
                                <Toggle on={draft.featured} onChange={(v) => setDraft({ ...draft, featured: v })} label="Featured" disabled={!canEdit} />
                                {draft.featured ? 'Shown in featured spots' : 'Not featured'}
                            </span>
                        </div>
                        {!isNew && current && draft.slug !== current.slug && !slugError && (
                            <span className="text-[12px] text-muted sm:col-span-2">Changing the slug changes the public address. Add a redirect in Technical SEO so existing links keep working.</span>
                        )}

                        {cfg.fields.map((f) => {
                            const span = f.half ? '' : 'sm:col-span-2';
                            const v = draft.data[f.k];
                            const dis = !canEdit;
                            switch (f.kind) {
                                case 'text':
                                case 'url':
                                case 'date':
                                    return (
                                        <Field key={f.k} label={f.label} hint={f.hint} error={err(f.k)} className={span}>
                                            <Input type={f.kind === 'url' ? 'url' : f.kind === 'date' ? 'date' : 'text'} value={str(v)} disabled={dis} onChange={(e) => setData(f.k, e.target.value)} />
                                        </Field>
                                    );
                                case 'textarea':
                                    return (
                                        <Field key={f.k} label={f.label} hint={f.hint} error={err(f.k)} className={span}>
                                            <Textarea rows={3} value={str(v)} disabled={dis} onChange={(e) => setData(f.k, e.target.value)} />
                                        </Field>
                                    );
                                case 'image':
                                case 'icon':
                                    return (
                                        <Field key={f.k} label={f.label} hint={f.kind === 'icon' ? 'Lucide icon name' : 'Path such as /images/…'} error={err(f.k)} className={span}>
                                            <span className="flex items-center gap-2.5">
                                                {f.kind === 'image' ? (
                                                    <ImagePreview src={str(v)} size={f.half ? 40 : 56} />
                                                ) : (
                                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-navy/[0.08] bg-cream">{str(v) && <Ic name={str(v)} size={18} />}</span>
                                                )}
                                                <Input value={str(v)} disabled={dis} onChange={(e) => setData(f.k, e.target.value.trim())} />
                                            </span>
                                        </Field>
                                    );
                                case 'bool':
                                    return (
                                        <div key={f.k} className={`flex flex-col gap-1.5 text-[13px] text-muted ${span}`}>
                                            Concept
                                            <span className="flex h-10 items-center gap-2.5 text-navy">
                                                <Toggle on={!!v} onChange={(b) => setData(f.k, b)} label={f.label} disabled={dis} />
                                                <span className="text-[13px]">{f.label}</span>
                                            </span>
                                        </div>
                                    );
                                case 'lines':
                                case 'paras':
                                case 'csv':
                                    return (
                                        <Field key={f.k} label={f.label} hint={f.hint} error={err(f.k)} className={span}>
                                            {f.kind === 'csv' ? (
                                                <Input value={draft.texts[f.k]} disabled={dis} onChange={(e) => setText(f.k, e.target.value)} />
                                            ) : (
                                                <Textarea rows={f.kind === 'paras' ? 6 : 4} value={draft.texts[f.k]} disabled={dis} onChange={(e) => setText(f.k, e.target.value)} />
                                            )}
                                        </Field>
                                    );
                                case 'rows3':
                                    return <Rows3Editor key={f.k} label={f.label} rows={rows3(v)} onChange={(r) => setData(f.k, r)} disabled={dis} />;
                                case 'blocks':
                                    return (
                                        <div key={f.k} className="sm:col-span-2">
                                            <BlockEditor blocks={(v as Block[]) ?? []} onChange={(b) => setData(f.k, b)} types={['p', 'h2', 'ul', 'tip', 'faq']} disabled={dis} />
                                        </div>
                                    );
                            }
                        })}
                    </div>
                )}
            </Drawer>

            <Confirm
                open={!!toDelete}
                title={`Delete “${toDelete?.title ?? ''}”?`}
                body={`The ${cfg.singular} is removed from the site and the sitemap. Consider adding a redirect in Technical SEO so existing links keep working.`}
                onCancel={() => setToDelete(null)}
                onConfirm={() => toDelete && router.delete(`/admin/content/${type}/${toDelete.id}`, { preserveScroll: true, preserveState: true, onSuccess: () => setToDelete(null) })}
            />
        </AdminLayout>
    );
}

/** Rows of [icon, title, text] — project "feats" and product "features". */
function Rows3Editor({ label, rows, onChange, disabled }: { label: string; rows: Row3[]; onChange: (r: Row3[]) => void; disabled?: boolean }) {
    const set = (i: number, j: 0 | 1 | 2, s: string) => onChange(rows.map((r, k) => (k === i ? (r.map((x, m) => (m === j ? s : x)) as Row3) : r)));
    const move = (i: number, d: number) => {
        const j = i + d;
        if (j < 0 || j >= rows.length) return;
        const next = [...rows];
        [next[i], next[j]] = [next[j], next[i]];
        onChange(next);
    };
    return (
        <div className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-[13px] text-muted">{label}</span>
            {rows.map((r, i) => (
                <div key={i} className="flex flex-col gap-2 rounded-[10px] border border-navy/[0.08] bg-white p-3">
                    <div className="flex items-center gap-2">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cream">{r[0] && <Ic name={r[0]} size={17} />}</span>
                        <Input aria-label={`${label} ${i + 1} icon`} placeholder="icon" value={r[0]} disabled={disabled} onChange={(e) => set(i, 0, e.target.value.trim())} className="!w-28" />
                        <Input aria-label={`${label} ${i + 1} title`} placeholder="Title" value={r[1]} disabled={disabled} onChange={(e) => set(i, 1, e.target.value)} />
                    </div>
                    <div className="flex items-start gap-2">
                        <Textarea aria-label={`${label} ${i + 1} text`} placeholder="Text" rows={2} value={r[2]} disabled={disabled} onChange={(e) => set(i, 2, e.target.value)} />
                        <span className="flex flex-col gap-1">
                            <IconBtn icon="chevron-up" label="Move up" onClick={() => move(i, -1)} disabled={disabled || i === 0} />
                            <IconBtn icon="chevron-down" label="Move down" onClick={() => move(i, 1)} disabled={disabled || i === rows.length - 1} />
                            <IconBtn icon="x" label="Remove" onClick={() => onChange(rows.filter((_, k) => k !== i))} disabled={disabled} />
                        </span>
                    </div>
                </div>
            ))}
            <button type="button" disabled={disabled} onClick={() => onChange([...rows, ['circle-check', '', '']])} className="flex h-8 items-center gap-1.5 self-start rounded-full border border-dashed border-navy/25 bg-transparent px-2.5 text-xs disabled:opacity-45">
                <Ic name="plus" size={13} />
                Add {label.toLowerCase().replace(/s$/, '')}
            </button>
        </div>
    );
}
