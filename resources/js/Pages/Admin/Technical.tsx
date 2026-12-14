import { CheckList, CodePanel, CopyBtn, lines, OpenLink, Segmented } from '@/Components/Admin/Seo/bits';
import { Btn, Card, Confirm, Drawer, Empty, Field, Input, Select, Textarea, Toggle, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { InertiaFormProps, router, useForm } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';

type SitemapUrl = { loc: string; lastmod: string | null };
type RobotsSettings = { disallow?: string[]; extra?: string | null };
type Redirect = { id: number; from_path: string; to_path: string | null; code: number; active: boolean; hits: number; created_at: string | null; updated_at: string | null };
type Diagnostic = { level: 'ok' | 'warn' | 'error'; label: string; detail: string };
type Props = { sitemap: SitemapUrl[]; robots: string; robotsSettings: RobotsSettings; redirects: Redirect[]; diagnostics: Diagnostic[] };

type Tab = 'sitemap' | 'robots' | 'redirects' | 'diagnostics';
const TABS: [Tab, string, string][] = [
    ['sitemap', 'Sitemap', 'network'],
    ['robots', 'robots.txt', 'bot'],
    ['redirects', 'Redirects', 'corner-down-right'],
    ['diagnostics', 'Diagnostics', 'scan-search'],
];

export default function Technical(props: Props) {
    const [tab, setTab] = useState<Tab>('sitemap');
    useEffect(() => {
        const t = new URLSearchParams(window.location.search).get('tab') as Tab | null;
        if (t && TABS.some(([k]) => k === t)) setTab(t);
    }, []);

    const issues = props.diagnostics.filter((d) => d.level !== 'ok').length;

    return (
        <AdminLayout module="technical">
            <div className="flex flex-col gap-3.5">
                <Segmented tabs={TABS.map(([k, l, i]) => [k, k === 'diagnostics' && issues ? `${l} (${issues})` : l, i] as [Tab, string, string])} value={tab} onChange={setTab} />
                {tab === 'sitemap' && <SitemapTab sitemap={props.sitemap} />}
                {tab === 'robots' && <RobotsTab robots={props.robots} settings={props.robotsSettings} />}
                {tab === 'redirects' && <RedirectsTab redirects={props.redirects} />}
                {tab === 'diagnostics' && <DiagnosticsTab diagnostics={props.diagnostics} />}
            </div>
        </AdminLayout>
    );
}

/* ---------------------------------------------------------------- Sitemap */

function SitemapTab({ sitemap }: { sitemap: SitemapUrl[] }) {
    const path = (loc: string) => {
        try {
            const u = new URL(loc);
            return { host: u.host, path: u.pathname };
        } catch {
            return { host: '', path: loc };
        }
    };
    return (
        <div className="overflow-hidden rounded-[14px] border border-navy/[0.07] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-[18px] py-3.5">
                <span className="flex flex-col gap-0.5">
                    <span className="text-[13.5px]">/sitemap.xml · {sitemap.length} URLs</span>
                    <span className="text-[11.5px] text-muted">Generated on every request from published, indexable pages and their collections.</span>
                </span>
                <OpenLink href="/sitemap.xml">Open /sitemap.xml</OpenLink>
            </div>
            {sitemap.length === 0 ? (
                <div className="border-t border-navy/[0.07] p-[18px]">
                    <Empty icon="network">No published, indexable URLs yet.</Empty>
                </div>
            ) : (
                <ul className="m-0 list-none p-0">
                    {sitemap.map((s) => {
                        const p = path(s.loc);
                        return (
                            <li key={s.loc} className="flex items-center gap-3 border-t border-navy/[0.07] px-[18px] py-2.5 text-[13px]">
                                <Ic name="circle-check" size={15} className="shrink-0" />
                                <a href={s.loc} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-navy no-underline hover:underline">
                                    <span className="text-muted">{p.host}</span>
                                    {p.path}
                                </a>
                                <span className="shrink-0 text-xs text-muted">{s.lastmod ?? 'no date'}</span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

/* ---------------------------------------------------------------- robots.txt */

/**
 * Rebuild the live preview from the saved text: the server writes
 * "User-agent: *", Disallow lines, "Allow: /", the AI crawler groups, the extra rules, then Sitemap.
 * Only the first group and the extra block change here, so the middle is reused as-is.
 */
function previewRobots(saved: string, savedSettings: RobotsSettings, disallow: string[], extra: string): string | null {
    const all = saved.replace(/\n$/, '').split('\n');
    const savedDisallow = savedSettings.disallow ?? ['/admin', '/login'];
    const head = 1 + savedDisallow.length + 1;
    if (all[0] !== 'User-agent: *' || all[head - 1] !== 'Allow: /') return null;
    const sitemapIdx = all.length - 1;
    if (!all[sitemapIdx]?.startsWith('Sitemap:')) return null;
    const savedExtra = (savedSettings.extra ?? '').trim();
    const extraLen = savedExtra ? savedExtra.split('\n').length + 1 : 0; // + blank line before it
    const middle = all.slice(head, sitemapIdx - 1 - extraLen);
    const out = ['User-agent: *', ...disallow.map((p) => 'Disallow: ' + p), 'Allow: /', ...middle];
    if (extra.trim()) out.push('', extra.trim());
    out.push('', all[sitemapIdx]);
    return out.join('\n') + '\n';
}

function RobotsTab({ robots, settings }: { robots: string; settings: RobotsSettings }) {
    const canEdit = useCanEdit();
    const form = useForm({ disallow: (settings.disallow ?? ['/admin', '/login']).join('\n'), extra: settings.extra ?? '' });
    const errors = form.errors as Record<string, string | undefined>;
    const paths = lines(form.data.disallow);
    const badPaths = paths.filter((p) => !p.startsWith('/'));
    const blocksAll = paths.includes('/');
    const preview = form.isDirty ? previewRobots(robots, settings, paths, form.data.extra) : robots;
    const disallowErr = Object.entries(errors)
        .filter(([k]) => k.startsWith('disallow'))
        .map(([, v]) => v)
        .join(' ');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (badPaths.length) return;
        form.transform((d) => ({ disallow: lines(d.disallow), extra: d.extra }));
        form.put('/admin/technical/robots', { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] items-start gap-3.5">
            <form onSubmit={submit} className="flex flex-col gap-3 rounded-[14px] border border-navy/[0.07] bg-white p-[18px]">
                <Field
                    label="Disallowed paths for all crawlers (one per line)"
                    error={disallowErr || (badPaths.length ? `Paths must start with “/”: ${badPaths.join(', ')}` : undefined)}
                >
                    <Textarea rows={5} spellCheck={false} value={form.data.disallow} onChange={(e) => form.setData('disallow', e.target.value)} disabled={!canEdit} className="font-mono text-[12.5px]" />
                </Field>
                {blocksAll && <span className="rounded-[10px] bg-[#FFF6DA] px-3 py-2 text-[12.5px] text-[#6B4E00]">“Disallow: /” blocks the whole site for every crawler.</span>}
                <Field label="Custom rules (appended)" error={errors.extra}>
                    <Textarea
                        rows={7}
                        spellCheck={false}
                        value={form.data.extra}
                        onChange={(e) => form.setData('extra', e.target.value)}
                        disabled={!canEdit}
                        placeholder={'User-agent: SomeBot\nDisallow: /'}
                        className="font-mono text-[12.5px]"
                    />
                </Field>
                <span className="text-[11.5px] text-muted">AI crawler rules come from the AI search module. The Sitemap line is added automatically.</span>
                <div className="flex items-center gap-2">
                    <Btn type="submit" icon="save" disabled={!canEdit || form.processing || !form.isDirty || badPaths.length > 0}>
                        {form.processing ? 'Saving…' : 'Save robots.txt'}
                    </Btn>
                    {form.isDirty && <span className="text-[11.5px] text-[#6B4E00]">Unsaved — preview shows the draft</span>}
                </div>
            </form>
            <CodePanel
                title={<>/robots.txt · {form.isDirty ? 'draft preview' : 'live'}</>}
                aside={
                    <>
                        <OpenLink href="/robots.txt">Open</OpenLink>
                        <CopyBtn text={preview ?? robots} />
                    </>
                }
                maxH="max-h-[520px]"
            >
                {preview ?? robots + '\n# (Save to see your changes in the preview.)'}
            </CodePanel>
        </div>
    );
}

/* ---------------------------------------------------------------- Redirects */

type RedirectForm = { from_path: string; to_path: string; code: string };

function clientRedirectError(d: RedirectForm): string | null {
    const from = d.from_path.trim();
    if (!from) return null;
    if (/^\/?admin(\/|$)/.test(from.replace(/^\/+/, '/'))) return 'Dashboard paths cannot be redirected.';
    if (d.code !== '410' && d.to_path.trim() && '/' + from.replace(/^\/+|\/+$/g, '') === '/' + d.to_path.trim().replace(/^\/+|\/+$/g, '')) return 'A redirect cannot point to itself.';
    return null;
}

function RedirectFields({ form, idPrefix, canEdit }: { form: InertiaFormProps<RedirectForm>; idPrefix: string; canEdit: boolean }) {
    const is410 = form.data.code === '410';
    return (
        <>
            <Field label="From" error={form.errors.from_path}>
                <Input id={`${idPrefix}-from`} value={form.data.from_path} onChange={(e) => form.setData('from_path', e.target.value)} placeholder="/old-page" disabled={!canEdit} required maxLength={255} />
            </Field>
            {!is410 && (
                <Field label="To" error={form.errors.to_path}>
                    <Input value={form.data.to_path} onChange={(e) => form.setData('to_path', e.target.value)} placeholder="/new-page or https://…" disabled={!canEdit} required maxLength={255} />
                </Field>
            )}
            <Field label="Type" error={form.errors.code}>
                <Select
                    value={form.data.code}
                    onChange={(e) => form.setData('code', e.target.value)}
                    disabled={!canEdit}
                    options={[
                        ['301', '301 · permanent'],
                        ['302', '302 · temporary'],
                        ['410', '410 · gone'],
                    ]}
                />
            </Field>
        </>
    );
}

function RedirectsTab({ redirects }: { redirects: Redirect[] }) {
    const canEdit = useCanEdit();
    const add = useForm<RedirectForm>({ from_path: '', to_path: '', code: '301' });
    const addErr = clientRedirectError(add.data);
    const [editing, setEditing] = useState<Redirect | null>(null);
    const [deleting, setDeleting] = useState<Redirect | null>(null);
    const [busy, setBusy] = useState<number | null>(null);

    const submitAdd = (e: FormEvent) => {
        e.preventDefault();
        if (addErr) return;
        add.transform((d) => ({ ...d, to_path: d.code === '410' ? null : d.to_path, code: Number(d.code) }));
        add.post('/admin/technical/redirects', { preserveScroll: true, onSuccess: () => add.reset() });
    };

    const setActive = (r: Redirect, active: boolean) => {
        setBusy(r.id);
        router.put(`/admin/technical/redirects/${r.id}`, { active }, { preserveScroll: true, onFinish: () => setBusy(null) });
    };

    return (
        <div className="overflow-hidden rounded-[14px] border border-navy/[0.07] bg-white">
            {canEdit && (
                <form onSubmit={submitAdd} className="grid grid-cols-1 items-start gap-2 px-[18px] py-3.5 sm:grid-cols-[1fr_1fr_150px_auto]">
                    <RedirectFields form={add} idPrefix="add" canEdit={canEdit} />
                    {add.data.code === '410' && <span className="hidden sm:block" />}
                    <Btn type="submit" icon="plus" className="sm:mt-[22px]" disabled={add.processing || !!addErr}>
                        Add
                    </Btn>
                    {addErr && <span className="text-xs text-danger sm:col-span-4">{addErr}</span>}
                </form>
            )}
            {redirects.length === 0 ? (
                <div className="border-t border-navy/[0.07] p-[18px]">
                    <Empty icon="corner-down-right">No redirects yet.</Empty>
                </div>
            ) : (
                <ul className="m-0 list-none p-0">
                    {redirects.map((r) => (
                        <li
                            key={r.id}
                            className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-navy/[0.07] px-[18px] py-2.5 text-[13px] md:grid md:grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)_48px_64px_auto] ${r.active ? '' : 'opacity-60'}`}
                        >
                            <span className="min-w-0 basis-full break-all md:basis-auto">{r.from_path}</span>
                            <Ic name="arrow-right" size={14} className="hidden md:block" />
                            <span className="min-w-0 basis-full break-all text-body md:basis-auto">
                                <span className="md:hidden">→ </span>
                                {r.code === 410 ? <span className="text-muted">Gone (410)</span> : r.to_path}
                            </span>
                            <span className="grid h-6 w-fit place-items-center rounded-full bg-cream px-2 text-[11.5px]">{r.code}</span>
                            <span className="text-xs text-muted">
                                {r.hits} hit{r.hits === 1 ? '' : 's'}
                            </span>
                            <span className="ml-auto flex items-center gap-1.5 md:ml-0">
                                <Toggle on={r.active} onChange={(v) => setActive(r, v)} label={`Redirect ${r.from_path} active`} disabled={!canEdit || busy === r.id} />
                                <button
                                    type="button"
                                    onClick={() => setEditing(r)}
                                    disabled={!canEdit}
                                    aria-label={`Edit redirect ${r.from_path}`}
                                    className="grid h-[30px] w-[30px] place-items-center rounded-lg border border-navy/10 bg-white disabled:opacity-45"
                                >
                                    <Ic name="pencil" size={13} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleting(r)}
                                    disabled={!canEdit}
                                    aria-label={`Delete redirect ${r.from_path}`}
                                    className="grid h-[30px] w-[30px] place-items-center rounded-lg border border-navy/10 bg-white disabled:opacity-45"
                                >
                                    <Ic name="trash-2" size={13} />
                                </button>
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            {editing && <EditRedirect key={editing.id} redirect={editing} onClose={() => setEditing(null)} />}
            <Confirm
                open={!!deleting}
                title="Delete redirect?"
                body={deleting ? `${deleting.from_path} will stop redirecting${deleting.code === 410 ? ' and return the normal page or 404' : ''}. This cannot be undone.` : ''}
                onCancel={() => setDeleting(null)}
                onConfirm={() => {
                    if (deleting) router.delete(`/admin/technical/redirects/${deleting.id}`, { preserveScroll: true });
                    setDeleting(null);
                }}
            />
        </div>
    );
}

function EditRedirect({ redirect, onClose }: { redirect: Redirect; onClose: () => void }) {
    const canEdit = useCanEdit();
    const form = useForm<RedirectForm>({ from_path: redirect.from_path, to_path: redirect.to_path ?? '', code: String(redirect.code) });
    const err = clientRedirectError(form.data);
    const submit = (e?: FormEvent) => {
        e?.preventDefault();
        if (err) return;
        form.transform((d) => ({ ...d, to_path: d.code === '410' ? null : d.to_path, code: Number(d.code) }));
        form.put(`/admin/technical/redirects/${redirect.id}`, { preserveScroll: true, onSuccess: onClose });
    };
    return (
        <Drawer
            open
            onClose={onClose}
            kicker="Edit redirect"
            title={redirect.from_path}
            footer={
                <>
                    <Btn variant="ghost" onClick={onClose}>
                        Cancel
                    </Btn>
                    <Btn icon="save" onClick={() => submit()} disabled={!canEdit || form.processing || !!err}>
                        Save redirect
                    </Btn>
                </>
            }
        >
            <form onSubmit={submit} className="flex flex-col gap-3 rounded-[14px] border border-navy/[0.07] bg-white p-4">
                <RedirectFields form={form} idPrefix="edit" canEdit={canEdit} />
                {err && <span className="text-xs text-danger">{err}</span>}
                <span className="text-[11.5px] text-muted">
                    {redirect.hits} hit{redirect.hits === 1 ? '' : 's'} so far. Saving re-activates the redirect.
                </span>
                <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
            </form>
        </Drawer>
    );
}

/* ---------------------------------------------------------------- Diagnostics */

function DiagnosticsTab({ diagnostics }: { diagnostics: Diagnostic[] }) {
    const errors = diagnostics.filter((d) => d.level === 'error').length;
    const warns = diagnostics.filter((d) => d.level === 'warn').length;
    const sorted = [...diagnostics].sort((a, b) => ['error', 'warn', 'ok'].indexOf(a.level) - ['error', 'warn', 'ok'].indexOf(b.level));
    return (
        <Card
            title={<span className="text-base">Configuration diagnostics</span>}
            aside={
                <span className="flex gap-1.5 text-[11.5px]">
                    {errors > 0 && <span className="rounded-full bg-danger/10 px-2.5 py-1 text-danger">{errors} error{errors > 1 ? 's' : ''}</span>}
                    {warns > 0 && <span className="rounded-full bg-[#FFF6DA] px-2.5 py-1 text-[#6B4E00]">{warns} warning{warns > 1 ? 's' : ''}</span>}
                    {!errors && !warns && <span className="rounded-full bg-mint-soft px-2.5 py-1 text-teal">All clear</span>}
                </span>
            }
        >
            <span className="text-[12.5px] text-muted">Computed from the site's saved data each time this page loads. No live HTTP crawl is run.</span>
            <CheckList
                items={sorted.map((d) => ({
                    ok: d.level === 'ok',
                    level: d.level,
                    label: (
                        <span className="flex flex-col gap-0.5">
                            <span>{d.label}</span>
                            {d.detail && <span className="break-words text-xs text-muted">{d.detail}</span>}
                        </span>
                    ),
                }))}
            />
        </Card>
    );
}
