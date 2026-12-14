import TagInput from '@/Components/Admin/AiSearch/TagInput';
import { arrayError, CheckItem, CheckList, CodePanel, CopyBtn, lines, OpenLink } from '@/Components/Admin/Seo/bits';
import { Btn, Card, Field, Input, Textarea, Toggle, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { router, useForm } from '@inertiajs/react';
import { FormEvent, ReactNode, useState } from 'react';

type Entity = { name?: string; job_title?: string | null; description?: string | null; knows_about?: string[] | null; area_served?: string[] | null; same_as?: string[] | null };
type Crawler = { name: string; org: string; on: boolean };
type Props = { entity: Entity | []; crawlers: Crawler[]; llms: string; robots: string };

// Crawlers that fetch pages to answer or cite in AI search (as opposed to training-only bots).
const SEARCH_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'PerplexityBot'];

function TagField({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5 text-[13px] text-muted">
            <span className="flex items-center justify-between gap-2">
                <label htmlFor={id}>{label}</label>
                {hint && <span className="text-[11.5px]">{hint}</span>}
            </span>
            {children}
            {error && <span className="text-xs text-danger">{error}</span>}
        </div>
    );
}

/** True when robots.txt blocks everything for the wildcard group. */
function blocksAll(robots: string): boolean {
    let inStar = false;
    for (const raw of robots.split('\n')) {
        const l = raw.trim();
        if (/^user-agent:/i.test(l)) inStar = l.split(':')[1].trim() === '*';
        else if (inStar && /^disallow:\s*\/\s*$/i.test(l)) return true;
    }
    return false;
}

export default function AiSearch({ entity: rawEntity, crawlers, llms, robots }: Props) {
    const canEdit = useCanEdit();
    const entity: Entity = Array.isArray(rawEntity) ? {} : rawEntity;

    const form = useForm({
        name: entity.name ?? '',
        job_title: entity.job_title ?? '',
        description: entity.description ?? '',
        knows_about: entity.knows_about ?? [],
        area_served: entity.area_served ?? [],
        same_as: (entity.same_as ?? []).join('\n'),
    });
    const errors = form.errors as Record<string, string | undefined>;
    const badUrls = lines(form.data.same_as).filter((u) => !/^https?:\/\/[^\s/]+\.[^\s]+/i.test(u));

    const saveEntity = (e: FormEvent) => {
        e.preventDefault();
        if (badUrls.length) return;
        form.transform((d) => ({ entity: { ...d, same_as: lines(d.same_as) } }));
        form.put('/admin/ai-search', { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    const [busy, setBusy] = useState<string | null>(null);
    const toggleCrawler = (name: string, on: boolean) => {
        const map = Object.fromEntries(crawlers.map((c) => [c.name, c.name === name ? on : c.on]));
        setBusy(name);
        router.put('/admin/ai-search', { crawlers: map }, { preserveScroll: true, onFinish: () => setBusy(null) });
    };

    // Readiness — computed from what is saved (the props), not the unsaved draft.
    const sameAs = (entity.same_as ?? []).filter(Boolean);
    const knows = entity.knows_about ?? [];
    const searchAllowed = crawlers.filter((c) => c.on && SEARCH_BOTS.includes(c.name));
    const llmsPages = (llms.split('\n## ').find((s) => s.startsWith('Pages\n')) ?? '').split('\n').filter((l) => l.startsWith('- ')).length;
    const aiChecks: CheckItem[] = [
        { ok: !!entity.name && !!entity.job_title && !!entity.description, label: 'Entity profile has name, job title and description' },
        { ok: knows.length >= 3, label: `Expertise topics listed (${knows.length})` },
        { ok: (entity.area_served ?? []).length > 0, label: 'Areas served are listed' },
        { ok: sameAs.length >= 2, label: `At least two same-as profiles link the entity across the web (${sameAs.length})` },
        { ok: searchAllowed.length > 0, label: searchAllowed.length ? `AI search crawlers allowed: ${searchAllowed.map((c) => c.name).join(', ')}` : 'No AI search crawler is allowed' },
        { ok: !blocksAll(robots), label: blocksAll(robots) ? 'robots.txt blocks all crawlers (User-agent: * Disallow: /)' : 'robots.txt does not block the whole site' },
        { ok: /^Sitemap:/m.test(robots), label: 'robots.txt points to the sitemap' },
        { ok: llmsPages > 0, label: `llms.txt lists ${llmsPages} published page${llmsPages === 1 ? '' : 's'}` },
    ];
    const passed = aiChecks.filter((c) => c.ok).length;

    return (
        <AdminLayout module="ai">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-4">
                <div className="flex min-w-0 flex-col gap-4">
                    <form onSubmit={saveEntity} className="flex flex-col gap-3 rounded-[14px] border border-navy/[0.07] bg-white p-5">
                        <h2 className="m-0 flex items-center gap-2 font-display text-base font-semibold">
                            <Ic name="id-card" size={17} />
                            Entity profile
                        </h2>
                        <span className="text-[12.5px] leading-normal text-muted">
                            The single source of truth for who you are. Used in the Person schema on every page and in llms.txt.
                        </span>
                        <Field label="Name" error={errors['entity.name']}>
                            <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} disabled={!canEdit} required maxLength={120} />
                        </Field>
                        <Field label="Job title" error={errors['entity.job_title']}>
                            <Input value={form.data.job_title} onChange={(e) => form.setData('job_title', e.target.value)} disabled={!canEdit} maxLength={160} />
                        </Field>
                        <Field label="Description" hint={`${form.data.description.length} / 600`} error={errors['entity.description']}>
                            <Textarea value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} disabled={!canEdit} maxLength={600} />
                        </Field>
                        <TagField id="knows-about" label="Knows about" hint="Enter or comma to add" error={arrayError(errors, 'entity.knows_about')}>
                            <TagInput id="knows-about" value={form.data.knows_about} onChange={(v) => form.setData('knows_about', v)} disabled={!canEdit} placeholder="e.g. Technical SEO" />
                        </TagField>
                        <TagField id="area-served" label="Areas served" error={arrayError(errors, 'entity.area_served')}>
                            <TagInput id="area-served" value={form.data.area_served} onChange={(v) => form.setData('area_served', v)} disabled={!canEdit} placeholder="e.g. United States" />
                        </TagField>
                        <Field
                            label="Same-as profiles (one URL per line)"
                            error={arrayError(errors, 'entity.same_as') || (badUrls.length ? `Not a full URL: ${badUrls.join(', ')}` : undefined)}
                        >
                            <Textarea
                                rows={4}
                                value={form.data.same_as}
                                onChange={(e) => form.setData('same_as', e.target.value)}
                                disabled={!canEdit}
                                placeholder={'https://github.com/…\nhttps://www.linkedin.com/in/…'}
                                className="text-[13px]"
                            />
                        </Field>
                        <div className="flex items-center gap-2">
                            <Btn type="submit" icon="save" disabled={!canEdit || form.processing || !form.isDirty || badUrls.length > 0}>
                                {form.processing ? 'Saving…' : 'Save profile'}
                            </Btn>
                            {form.isDirty && <span className="text-[11.5px] text-[#6B4E00]">Unsaved changes</span>}
                        </div>
                    </form>

                    <Card
                        title={
                            <span className="flex items-center gap-2 text-base">
                                <Ic name="bot" size={17} />
                                AI crawler policy
                            </span>
                        }
                    >
                        <span className="text-[12.5px] leading-normal text-muted">Each switch writes an Allow or Disallow rule for that crawler into robots.txt.</span>
                        <ul className="m-0 flex list-none flex-col p-0">
                            {crawlers.map((c) => (
                                <li key={c.name} className="flex items-center gap-3 border-t border-navy/[0.06] py-2.5">
                                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                        <span className="text-[13.5px]">{c.name}</span>
                                        <span className="text-[11.5px] text-muted">
                                            {c.org || 'Custom crawler'} · {c.on ? 'Allowed' : 'Blocked'}
                                        </span>
                                    </span>
                                    <Toggle on={c.on} onChange={(v) => toggleCrawler(c.name, v)} label={`Allow ${c.name}`} disabled={!canEdit || busy !== null} />
                                </li>
                            ))}
                        </ul>
                        {!crawlers.length && <span className="text-[13px] text-muted">No crawler policy is configured.</span>}
                    </Card>
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                    <Card
                        title={<span className="text-base">AI search readiness</span>}
                        aside={
                            <span className={`text-[13px] ${passed === aiChecks.length ? 'text-teal' : 'text-[#6B4E00]'}`}>
                                {passed} / {aiChecks.length}
                            </span>
                        }
                    >
                        <CheckList items={aiChecks} />
                        <span className="text-[11.5px] text-muted">Computed from the saved settings. These checks improve clarity for AI-assisted search; they do not guarantee inclusion or ranking.</span>
                    </Card>
                    <CodePanel
                        title={
                            <>
                                <Ic name="file-text" size={15} />
                                /llms.txt <span className="text-[11.5px] text-muted">· generated</span>
                            </>
                        }
                        aside={
                            <>
                                <OpenLink href="/llms.txt">Open /llms.txt</OpenLink>
                                <CopyBtn text={llms} />
                            </>
                        }
                    >
                        {llms}
                    </CodePanel>
                    <CodePanel
                        title={
                            <>
                                <Ic name="bot" size={15} />
                                /robots.txt <span className="text-[11.5px] text-muted">· generated</span>
                            </>
                        }
                        aside={
                            <>
                                <OpenLink href="/robots.txt">Open /robots.txt</OpenLink>
                                <CopyBtn text={robots} />
                            </>
                        }
                        maxH="max-h-[260px]"
                    >
                        {robots}
                    </CodePanel>
                    <span className="text-[11.5px] text-muted">Both files are rebuilt from your pages and settings on every request. Edit other robots.txt rules in Technical SEO.</span>
                </div>
            </div>
        </AdminLayout>
    );
}
