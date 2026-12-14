import { Block, BlockEditor, cleanBlocks } from '@/Components/Admin/Pages/BlockEditor';
import { EditorTabs, IconBtn, SLUG_RE, SearchBox, Segmented, payload, queryOf, slugify, stripQuery } from '@/Components/Admin/Pages/shared';
import { Btn, Confirm, Drawer, Empty, Field, Input, Select, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { AdminPage, ago, checks, scoreColor, scoreOf } from '@/lib/seoChecks';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

type Revision = { id: number; subject_id: number; user_id: number | null; created_at: string; user: { id: number; name: string } | null };
type Tab = 'All' | 'Published' | 'Drafts';
type EdTab = 'content' | 'seo' | 'revisions';
type Draft = { id: number | null; title: string; h1: string; slug: string; status: 'draft' | 'published'; blocks: Block[] };

/** Paths the application serves itself (mirrors PageController::RESERVED). */
const RESERVED = ['about', 'services', 'work', 'case-studies', 'products', 'engineering', 'insights', 'lab', 'contact', 'privacy-policy', 'terms', 'login', 'logout', 'admin', 'profile', 'forgot-password', 'reset-password', 'up', 'home'];

const TEMPLATE_LABEL: Record<string, string> = { custom: 'Custom', legal: 'Legal' };
const tplLabel = (t: string) => TEMPLATE_LABEL[t] ?? t.charAt(0).toUpperCase() + t.slice(1);

const fromPage = (p: AdminPage): Draft => ({ id: p.id, title: p.title, h1: p.h1 ?? '', slug: p.slug, status: p.status, blocks: (p.blocks ?? []) as Block[] });
const blankDraft = (): Draft => ({ id: null, title: '', h1: '', slug: '', status: 'draft', blocks: [['p', '']] });

export default function Pages({ pages, revisions }: { pages: AdminPage[]; revisions: Revision[] }) {
    const canEdit = useCanEdit();
    const { url } = usePage();
    const [tab, setTab] = useState<Tab>('All');
    const [q, setQ] = useState('');
    const [draft, setDraft] = useState<Draft | null>(null);
    const [edTab, setEdTab] = useState<EdTab>('content');
    const [slugTouched, setSlugTouched] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [toDelete, setToDelete] = useState<AdminPage | null>(null);

    const page = draft?.id ? pages.find((p) => p.id === draft.id) ?? null : null;
    const isNew = !!draft && draft.id === null;
    const slugEditable = isNew || page?.template === 'custom';
    const bodyEditable = isNew || !!page?.editable_body;

    const openNew = () => {
        setDraft(blankDraft());
        setSlugTouched(false);
        setErrors({});
        setEdTab('content');
    };
    const openEdit = (p: AdminPage) => {
        setDraft(fromPage(p));
        setErrors({});
        setEdTab('content');
    };

    useEffect(() => {
        const q = queryOf(url);
        if (q.get('new') === '1') {
            if (canEdit) openNew();
            stripQuery();
        }
        // ?edit=ID opens that page's editor (from the "Edit this page" link in the site's admin bar).
        const editId = Number(q.get('edit'));
        if (editId) {
            const p = pages.find((x) => x.id === editId);
            if (p) openEdit(p);
            stripQuery();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const counts = { All: pages.length, Published: pages.filter((p) => p.status === 'published').length, Drafts: pages.filter((p) => p.status === 'draft').length };
    const rows = useMemo(() => {
        const s = q.trim().toLowerCase();
        return pages.filter(
            (p) => (tab === 'All' || (tab === 'Published' ? p.status === 'published' : p.status === 'draft')) && (!s || p.title.toLowerCase().includes(s) || p.route.toLowerCase().includes(s)),
        );
    }, [pages, tab, q]);

    // Client-side slug guard, so the server's 422 abort is never hit.
    const slugError = (() => {
        if (!draft || !slugEditable) return '';
        if (!draft.slug) return 'A slug is required.';
        if (!SLUG_RE.test(draft.slug)) return 'Use lowercase letters, numbers and hyphens.';
        if (RESERVED.includes(draft.slug) || draft.slug.startsWith('admin')) return 'That address is used by the site itself.';
        if (pages.some((p) => p.slug === draft.slug && p.id !== draft.id)) return 'Another page already uses this address.';
        return '';
    })();

    const setDraftField = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

    const togglePublish = (p: AdminPage) =>
        router.put(`/admin/pages/${p.id}`, payload({ title: p.title, h1: p.h1, status: p.status === 'published' ? 'draft' : 'published', blocks: p.blocks }), { preserveScroll: true, preserveState: true });

    const save = () => {
        if (!draft || slugError || !draft.title.trim()) {
            if (draft && !draft.title.trim()) setErrors({ title: 'A title is required.' });
            return;
        }
        const body: Record<string, unknown> = { title: draft.title, h1: draft.h1 || null, status: draft.status, blocks: bodyEditable ? cleanBlocks(draft.blocks) : (page?.blocks ?? []) };
        if (slugEditable) body.slug = draft.slug;
        const opts = {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onError: (e: Record<string, string>) => setErrors(e),
            onSuccess: () => setDraft(null),
        };
        if (isNew) router.post('/admin/pages', payload(body), opts);
        else router.put(`/admin/pages/${draft.id}`, payload(body), opts);
    };

    const restore = (r: Revision) =>
        router.post(
            `/admin/pages/${r.subject_id}/revisions/${r.id}/restore`,
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: (pg) => {
                    const fresh = (pg.props.pages as AdminPage[]).find((p) => p.id === r.subject_id);
                    if (fresh) setDraft(fromPage(fresh));
                    setEdTab('content');
                },
            },
        );

    const pageRevisions = page ? revisions.filter((r) => r.subject_id === page.id) : [];
    const score = page ? scoreOf(page) : null;

    return (
        <AdminLayout
            module="pages"
            actions={
                <Btn icon="plus" onClick={openNew} disabled={!canEdit}>
                    New page
                </Btn>
            }
        >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <Segmented options={['All', 'Published', 'Drafts'] as Tab[]} value={tab} onChange={setTab} render={(t) => `${t} · ${counts[t]}`} />
                <SearchBox value={q} onChange={setQ} placeholder="Search pages…" />
            </div>

            <div className="overflow-x-auto rounded-[14px] border border-navy/[0.07] bg-white">
                <table className="w-full min-w-[820px] border-collapse text-[13.5px]">
                    <thead>
                        <tr className="text-left text-xs text-muted">
                            <th className="px-[18px] py-3 font-medium">Page</th>
                            <th className="p-3 font-medium">Template</th>
                            <th className="p-3 font-medium">Status</th>
                            <th className="p-3 font-medium">SEO</th>
                            <th className="p-3 font-medium">Updated</th>
                            <th className="px-[18px] py-3">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((p) => {
                            const s = scoreOf(p);
                            const pub = p.status === 'published';
                            const custom = p.template === 'custom';
                            return (
                                <tr key={p.id} className="transition-colors hover:bg-[#F8F9FB]">
                                    <td className="border-t border-navy/[0.07] px-[18px] py-3">
                                        <span className="flex flex-col gap-0.5">
                                            <button type="button" onClick={() => openEdit(p)} className="self-start border-0 bg-transparent p-0 text-left font-medium text-navy">
                                                {p.title}
                                            </button>
                                            <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 self-start text-xs text-muted hover:text-teal">
                                                {p.route}
                                                <Ic name="external-link" size={11} />
                                            </a>
                                        </span>
                                    </td>
                                    <td className="border-t border-navy/[0.07] p-3 text-body">{tplLabel(p.template)}</td>
                                    <td className="border-t border-navy/[0.07] p-3">
                                        <button
                                            type="button"
                                            onClick={() => togglePublish(p)}
                                            disabled={!canEdit}
                                            title={pub ? 'Unpublish' : 'Publish'}
                                            className={`flex h-7 items-center gap-1.5 rounded-full border-0 px-2.5 text-xs capitalize disabled:cursor-default ${pub ? 'bg-mint-soft text-teal' : 'bg-[#FFF6DA] text-[#6B4E00]'}`}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} />
                                            {p.status}
                                        </button>
                                    </td>
                                    <td className="border-t border-navy/[0.07] p-3">
                                        <ScoreBar score={s} />
                                    </td>
                                    <td className="border-t border-navy/[0.07] p-3 text-[12.5px] text-muted">{ago(p.updated_at)}</td>
                                    <td className="border-t border-navy/[0.07] px-[18px] py-3">
                                        <span className="flex justify-end gap-1.5">
                                            <IconBtn icon="eye" label={`View “${p.title}”`} href={p.url} />
                                            <IconBtn icon="pencil" label={`Edit “${p.title}”`} onClick={() => openEdit(p)} />
                                            <IconBtn
                                                icon="trash-2"
                                                label={`Delete “${p.title}”`}
                                                title={custom ? 'Delete page' : 'Built-in pages can be unpublished but not deleted'}
                                                disabled={!canEdit || !custom}
                                                onClick={() => setToDelete(p)}
                                            />
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {rows.length === 0 && <div className="border-t border-navy/[0.07] p-10 text-center text-sm text-muted">No pages match.</div>}
            </div>

            <Drawer
                open={!!draft}
                onClose={() => setDraft(null)}
                kicker={isNew ? 'New page' : `Page · ${page ? tplLabel(page.template) : ''} template`}
                title={draft?.title || (isNew ? 'Untitled page' : '')}
                footer={
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                        {page ? (
                            <a href={page.url} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-navy/[0.14] bg-white px-4 text-[13px] text-navy">
                                <Ic name="eye" size={14} />
                                Preview
                            </a>
                        ) : (
                            <span />
                        )}
                        <span className="flex gap-2">
                            <Btn variant="ghost" onClick={() => setDraft(null)}>
                                Cancel
                            </Btn>
                            <Btn onClick={save} disabled={!canEdit || saving || !!slugError || !draft?.title.trim()}>
                                {saving ? 'Saving…' : isNew ? 'Create page' : 'Save changes'}
                            </Btn>
                        </span>
                    </div>
                }
            >
                {draft && (
                    <>
                        {!isNew && (
                            <EditorTabs<EdTab>
                                tabs={[
                                    ['content', 'Content'],
                                    ['seo', `SEO · ${score ?? '—'}`],
                                    ['revisions', `Revisions · ${pageRevisions.length}`],
                                ]}
                                value={edTab}
                                onChange={setEdTab}
                            />
                        )}

                        {(isNew || edTab === 'content') && (
                            <div className="flex flex-col gap-3.5">
                                {page && !page.editable_body && (
                                    <div className="flex gap-2.5 rounded-[10px] bg-[#FFF6DA] p-3 text-[13px] leading-relaxed text-[#6B4E00]">
                                        <Ic name="info" size={16} className="mt-0.5 shrink-0" />
                                        <span>
                                            This is a built-in <b>{tplLabel(page.template)}</b> page. Its layout and sections are designed in code; here you can change its title, H1 heading and publish status, and its
                                            SEO in the SEO tab.
                                        </span>
                                    </div>
                                )}
                                <Field label="Title" error={errors.title}>
                                    <Input
                                        value={draft.title}
                                        disabled={!canEdit}
                                        onChange={(e) => {
                                            const title = e.target.value;
                                            setDraft((d) => (d ? { ...d, title, slug: isNew && !slugTouched ? slugify(title) : d.slug } : d));
                                        }}
                                    />
                                </Field>
                                <Field label="H1 heading" hint="Defaults to the title" error={errors.h1}>
                                    <Input value={draft.h1} placeholder={draft.title} disabled={!canEdit} onChange={(e) => setDraftField('h1', e.target.value)} />
                                </Field>
                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    {slugEditable ? (
                                        <Field label="Slug" hint={`/${draft.slug || '…'}`} error={slugError || errors.slug}>
                                            <Input
                                                value={draft.slug}
                                                disabled={!canEdit}
                                                onChange={(e) => {
                                                    setSlugTouched(true);
                                                    setDraftField('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                                                }}
                                            />
                                        </Field>
                                    ) : (
                                        <Field label="Address" hint="Fixed for built-in pages">
                                            <Input value={page?.route ?? ''} readOnly disabled />
                                        </Field>
                                    )}
                                    <Field label="Status" error={errors.status}>
                                        <Select
                                            value={draft.status}
                                            disabled={!canEdit}
                                            options={[
                                                ['published', 'Published'],
                                                ['draft', 'Draft'],
                                            ]}
                                            onChange={(e) => setDraftField('status', e.target.value as Draft['status'])}
                                        />
                                    </Field>
                                </div>
                                {page && page.route !== '/' && draft.slug !== page.slug && slugEditable && !slugError && (
                                    <span className="text-[12px] text-muted">Changing the slug changes the page address. Add a redirect from {page.route} in Technical SEO so existing links keep working.</span>
                                )}
                                {bodyEditable && <BlockEditor blocks={draft.blocks} onChange={(b) => setDraftField('blocks', b)} types={['p', 'h2', 'ul']} disabled={!canEdit} />}
                                {errors.blocks && <span className="text-xs text-danger">{errors.blocks}</span>}
                            </div>
                        )}

                        {!isNew && edTab === 'seo' && page && (
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-4 rounded-[12px] bg-white p-4">
                                    <span
                                        className="grid h-16 w-16 shrink-0 place-items-center rounded-full"
                                        style={{ background: `conic-gradient(${scoreColor(score!)} ${score! * 3.6}deg, #F4F5F8 0)` }}
                                        role="img"
                                        aria-label={`SEO score ${score}`}
                                    >
                                        <span className="grid h-[50px] w-[50px] place-items-center rounded-full bg-white font-display text-lg font-semibold">{score}</span>
                                    </span>
                                    <span className="flex flex-1 flex-col gap-1">
                                        <span className="font-display text-[15px] font-semibold">SEO score</span>
                                        <span className="text-[12.5px] text-muted">Titles, description, keyphrase, canonical, robots and schema are edited in the SEO module.</span>
                                    </span>
                                </div>
                                <Link href={`/admin/seo?page=${page.id}`} className="inline-flex h-10 items-center gap-2 self-start rounded-full bg-navy px-4 text-[13px] text-white hover:text-white">
                                    <Ic name="search-check" size={14} invert />
                                    Edit SEO for this page
                                </Link>
                                <ul className="m-0 flex list-none flex-col gap-1 rounded-[12px] bg-white p-3">
                                    {checks(page).map((c) => (
                                        <li key={c.label} className="flex items-start gap-2 py-1 text-[13px]">
                                            <Ic name={c.ok ? 'circle-check' : 'circle-alert'} size={15} className="mt-0.5 shrink-0" />
                                            <span className={c.ok ? 'text-body' : 'text-navy'}>{c.label}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {!isNew && edTab === 'revisions' && (
                            <div className="flex flex-col gap-1.5">
                                {pageRevisions.length === 0 && <span className="text-[13px] text-muted">No revisions yet — saving creates one.</span>}
                                {pageRevisions.map((r) => (
                                    <div key={r.id} className="flex items-center gap-2.5 rounded-lg bg-white p-3 text-[13.5px]">
                                        <Ic name="history" size={15} />
                                        <span className="flex flex-1 flex-col">
                                            <span>Version saved before an edit</span>
                                            <span className="text-xs text-muted">
                                                {r.user?.name ?? 'Unknown user'} · {new Date(r.created_at).toLocaleString()} · {ago(r.created_at)}
                                            </span>
                                        </span>
                                        <Btn variant="ghost" small icon="rotate-ccw" disabled={!canEdit} onClick={() => restore(r)}>
                                            Restore
                                        </Btn>
                                    </div>
                                ))}
                                {pageRevisions.length > 0 && <span className="text-[12px] text-muted">Restoring brings back the title, H1, status and content blocks. The current version is kept as a new revision.</span>}
                            </div>
                        )}
                    </>
                )}
            </Drawer>

            <Confirm
                open={!!toDelete}
                title={`Delete “${toDelete?.title ?? ''}”?`}
                body="The page and its SEO settings are deleted and it leaves the sitemap. Consider adding a redirect in Technical SEO so existing links keep working."
                confirmLabel="Delete page"
                onCancel={() => setToDelete(null)}
                onConfirm={() => toDelete && router.delete(`/admin/pages/${toDelete.id}`, { preserveScroll: true, preserveState: true, onSuccess: () => setToDelete(null) })}
            />
        </AdminLayout>
    );
}

function ScoreBar({ score }: { score: number }) {
    return (
        <span className="flex items-center gap-2" title={`SEO score ${score}`}>
            <span className="h-1.5 w-[60px] overflow-hidden rounded-full bg-[#F4F5F8]">
                <span className="block h-full" style={{ width: `${score}%`, background: scoreColor(score) }} />
            </span>
            <span className="text-[12.5px]">{score}</span>
        </span>
    );
}
