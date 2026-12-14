import { CheckList, ScoreRing } from '@/Components/Admin/Seo/bits';
import { Btn, Card, Empty, Field, Input, Select, Textarea, Toggle, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { AdminPage, checks, scoreColor, scoreOf } from '@/lib/seoChecks';
import { Link, useForm } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';

type Props = { pages: AdminPage[]; schemaTypes: string[] };

type SeoFields = Pick<
    AdminPage,
    'seo_title' | 'meta_description' | 'focus_keyphrase' | 'canonical' | 'robots_index' | 'robots_follow' | 'og_title' | 'og_image' | 'schema_type'
>;

const fieldsOf = (p: AdminPage): SeoFields => ({
    seo_title: p.seo_title,
    meta_description: p.meta_description,
    focus_keyphrase: p.focus_keyphrase,
    canonical: p.canonical,
    robots_index: p.robots_index,
    robots_follow: p.robots_follow,
    og_title: p.og_title,
    og_image: p.og_image,
    schema_type: p.schema_type,
});

const issuesLabel = (p: AdminPage) => {
    const bad = checks(p).filter((c) => !c.ok).length;
    return bad ? `${bad} issue${bad > 1 ? 's' : ''}` : 'All checks passed';
};

/** Cut like Google does (roughly): at a word boundary, with an ellipsis. */
const clip = (s: string, max: number) => {
    if (s.length <= max) return s;
    const cut = s.slice(0, max);
    const sp = cut.lastIndexOf(' ');
    return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:–—-]+$/, '') + ' …';
};

const serpUrl = (url: string) => {
    try {
        const u = new URL(url);
        const parts = u.pathname.split('/').filter(Boolean);
        return { host: u.host, path: parts.length ? ' › ' + parts.join(' › ') : '' };
    } catch {
        return { host: url, path: '' };
    }
};

export default function Seo({ pages, schemaTypes }: Props) {
    const [selectedId, setSelectedId] = useState<number | null>(pages[0]?.id ?? null);

    // Allow deep links such as /admin/seo?page=3 (from Overview reminders).
    useEffect(() => {
        const id = Number(new URLSearchParams(window.location.search).get('page'));
        if (id && pages.some((p) => p.id === id)) setSelectedId(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const page = pages.find((p) => p.id === selectedId) ?? pages[0];

    return (
        <AdminLayout module="seo">
            {!page ? (
                <Empty icon="file-text">No pages yet. Create one in Pages first.</Empty>
            ) : (
                <div className="flex flex-wrap items-start gap-4">
                    <nav
                        aria-label="Pages"
                        className="flex max-h-[calc(100vh-110px)] w-full flex-col gap-0.5 overflow-auto rounded-[14px] border border-navy/[0.07] bg-white p-2 md:sticky md:top-[84px] md:max-w-[300px] md:flex-[1_1_240px]"
                    >
                        {pages.map((p) => {
                            const sc = scoreOf(p);
                            const on = p.id === page.id;
                            return (
                                <button
                                    key={p.id}
                                    type="button"
                                    aria-current={on ? 'true' : undefined}
                                    onClick={() => setSelectedId(p.id)}
                                    className={`flex items-center gap-2.5 rounded-[10px] border-0 p-2.5 text-left text-navy ${on ? 'bg-cream' : 'bg-transparent hover:bg-cream/60'}`}
                                >
                                    <ScoreRing score={sc} />
                                    <span className="flex min-w-0 flex-1 flex-col gap-px">
                                        <span className="truncate text-[13.5px]">{p.title}</span>
                                        <span className="truncate text-[11.5px] text-muted">
                                            {issuesLabel(p)}
                                            {p.status === 'draft' ? ' · draft' : ''}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </nav>
                    <SeoEditor key={page.id} page={page} schemaTypes={schemaTypes} />
                </div>
            )}
        </AdminLayout>
    );
}

function SeoEditor({ page, schemaTypes }: { page: AdminPage; schemaTypes: string[] }) {
    const canEdit = useCanEdit();
    const form = useForm<SeoFields>(fieldsOf(page));
    const d = form.data;
    const live: AdminPage = { ...page, ...d };
    const liveChecks = checks(live);
    const score = scoreOf(live);

    const tLen = d.seo_title.length;
    const dLen = d.meta_description.length;
    const serpTitle = clip(d.seo_title || page.title, 60);
    const serpDesc = d.meta_description ? clip(d.meta_description, 160) : 'No meta description — search engines will pick text from the page.';
    const url = serpUrl(d.canonical || page.url);

    const submit = (e?: FormEvent) => {
        e?.preventDefault();
        form.put(`/admin/seo/${page.id}`, { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-3.5">
            <form onSubmit={submit} className="flex flex-col gap-3.5 rounded-[14px] border border-navy/[0.07] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <span className="flex min-w-0 flex-col">
                        <span className="font-display text-[17px] font-semibold">{page.title}</span>
                        <span className="text-[11.5px] text-muted">
                            {page.route} · {page.status}
                            {form.isDirty && <span className="text-[#6B4E00]"> · unsaved changes</span>}
                        </span>
                    </span>
                    <span className="flex flex-wrap gap-2">
                        <a
                            href={page.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-navy/[0.14] bg-white px-3 text-xs text-navy no-underline"
                        >
                            <Ic name="external-link" size={13} />
                            View page
                        </a>
                        <Link href="/admin/pages" className="inline-flex h-8 items-center gap-1.5 rounded-full border border-navy/[0.14] bg-white px-3 text-xs text-navy no-underline">
                            <Ic name="file-text" size={13} />
                            Pages
                        </Link>
                        <Btn small type="submit" icon="save" disabled={!canEdit || form.processing || !form.isDirty}>
                            {form.processing ? 'Saving…' : 'Save SEO'}
                        </Btn>
                    </span>
                </div>

                <div className="flex flex-col gap-1 rounded-[10px] border border-navy/[0.06] bg-[#F8F9FB] p-4" aria-label="Search result preview">
                    <span className="text-[11.5px] text-muted">Search result preview</span>
                    <span className="truncate text-[12.5px] text-[#3A3F55]">
                        {url.host}
                        <span className="text-muted">{url.path}</span>
                    </span>
                    <span className="break-words text-lg leading-[1.3] text-[#1A0DAB]">{serpTitle}</span>
                    <span className="break-words text-[13.5px] leading-normal text-[#4D5156]">{serpDesc}</span>
                    {!d.robots_index && <span className="mt-1 text-[11.5px] text-danger">This page is set to noindex — it will not appear in search results.</span>}
                </div>

                <Field
                    label="SEO title"
                    hint={<span className={tLen > 60 ? 'text-danger' : ''}>{tLen} / 60</span>}
                    error={form.errors.seo_title}
                >
                    <Input value={d.seo_title} placeholder={page.title} onChange={(e) => form.setData('seo_title', e.target.value)} disabled={!canEdit} maxLength={200} />
                </Field>
                <Field
                    label="Meta description"
                    hint={<span className={dLen > 160 ? 'text-danger' : ''}>{dLen} / 160</span>}
                    error={form.errors.meta_description}
                >
                    <Textarea value={d.meta_description} onChange={(e) => form.setData('meta_description', e.target.value)} disabled={!canEdit} maxLength={400} />
                </Field>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">
                    <Field label="Focus keyphrase" error={form.errors.focus_keyphrase}>
                        <Input value={d.focus_keyphrase} onChange={(e) => form.setData('focus_keyphrase', e.target.value)} disabled={!canEdit} maxLength={120} />
                    </Field>
                    <Field label="Canonical URL" error={form.errors.canonical}>
                        <Input type="url" value={d.canonical} placeholder={page.url} onChange={(e) => form.setData('canonical', e.target.value)} disabled={!canEdit} />
                    </Field>
                    <Field label="Social title (Open Graph)" error={form.errors.og_title}>
                        <Input value={d.og_title} placeholder={d.seo_title || page.title} onChange={(e) => form.setData('og_title', e.target.value)} disabled={!canEdit} maxLength={200} />
                    </Field>
                    <Field label="Social image path" hint="e.g. /images/…" error={form.errors.og_image}>
                        <Input value={d.og_image} placeholder="Site default image" onChange={(e) => form.setData('og_image', e.target.value)} disabled={!canEdit} maxLength={255} />
                    </Field>
                    <Field label="Schema type" error={form.errors.schema_type}>
                        <Select value={d.schema_type} options={schemaTypes} onChange={(e) => form.setData('schema_type', e.target.value)} disabled={!canEdit} />
                    </Field>
                </div>
                <div className="flex flex-wrap gap-[18px]">
                    <span className="flex items-center gap-2.5 text-[13.5px]">
                        <Toggle on={d.robots_index} onChange={(v) => form.setData('robots_index', v)} label="Allow indexing" disabled={!canEdit} />
                        Allow indexing
                    </span>
                    <span className="flex items-center gap-2.5 text-[13.5px]">
                        <Toggle on={d.robots_follow} onChange={(v) => form.setData('robots_follow', v)} label="Follow links" disabled={!canEdit} />
                        Follow links
                    </span>
                </div>
                {!canEdit && <span className="text-xs text-muted">You have read-only access.</span>}
            </form>

            <Card>
                <div className="flex items-center justify-between gap-3">
                    <h2 className="m-0 font-display text-base font-semibold">Analysis</h2>
                    <span className="flex items-center gap-2 text-[13px]" style={{ color: scoreColor(score) }}>
                        <ScoreRing score={score} size={40} inner={31} text="text-[11px] text-navy" />
                        {score} / 100
                    </span>
                </div>
                <CheckList items={liveChecks} />
                <span className="text-[11.5px] text-muted">Updates as you type. Checks are guidance for on-page SEO; they do not guarantee rankings.</span>
            </Card>
        </div>
    );
}
