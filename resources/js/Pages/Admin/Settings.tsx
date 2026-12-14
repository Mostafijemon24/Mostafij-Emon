import { ImagePreview } from '@/Components/Admin/Pages/shared';
import { Btn, Card, Field, Input, Select, Textarea, Toggle, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { SiteSettings } from '@/types/site';
import { router } from '@inertiajs/react';
import { useState } from 'react';

type SeoDefaults = { title_suffix: string; og_image: string; twitter_card: string };
type SiteKey = Exclude<keyof SiteSettings, 'accepting_projects'>;

const s = (v: unknown) => (typeof v === 'string' ? v : '');

export default function Settings({ site, seoDefaults, ownerEmail }: { site: Partial<SiteSettings> & Record<string, unknown>; seoDefaults: Partial<SeoDefaults>; ownerEmail: string | null }) {
    const canEdit = useCanEdit();
    const init = () => ({
        site: { ...site, accepting_projects: site.accepting_projects !== false } as Record<string, unknown>,
        seo: { title_suffix: s(seoDefaults.title_suffix), og_image: s(seoDefaults.og_image), twitter_card: s(seoDefaults.twitter_card) || 'summary_large_image' },
    });
    const [form, setForm] = useState(init);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);

    const setSite = (k: string, v: unknown) => setForm((f) => ({ ...f, site: { ...f.site, [k]: v } }));
    const setSeo = (k: keyof SeoDefaults, v: string) => setForm((f) => ({ ...f, seo: { ...f.seo, [k]: v } }));

    const save = () =>
        router.put(
            '/admin/settings',
            { site: form.site as Record<string, string | boolean>, seoDefaults: form.seo },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onError: (e) => setErrors(e),
                onSuccess: () => setErrors({}),
            },
        );

    const text = (k: SiteKey, label: string, opts: { type?: string; placeholder?: string; hint?: string; textarea?: boolean } = {}) => (
        <Field key={k} label={label} hint={opts.hint} error={errors[`site.${k}`]}>
            {opts.textarea ? (
                <Textarea rows={3} value={s(form.site[k])} disabled={!canEdit} onChange={(e) => setSite(k, e.target.value)} />
            ) : (
                <Input type={opts.type ?? 'text'} value={s(form.site[k])} placeholder={opts.placeholder} disabled={!canEdit} onChange={(e) => setSite(k, e.target.value)} />
            )}
        </Field>
    );

    const suffix = form.seo.title_suffix;
    const accepting = form.site.accepting_projects !== false;

    return (
        <AdminLayout
            module="settings"
            actions={
                <Btn icon="check" onClick={save} disabled={!canEdit || saving}>
                    {saving ? 'Saving…' : 'Save settings'}
                </Btn>
            }
        >
            {Object.keys(errors).length > 0 && (
                <div role="alert" className="flex items-center gap-2 rounded-[10px] bg-[#FDECEA] px-3.5 py-2.5 text-[13px] text-danger">
                    <Ic name="circle-alert" size={15} />
                    Some fields need attention — see the messages below.
                </div>
            )}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-4">
                <Card title="Website identity">
                    {text('name', 'Site name')}
                    {text('role', 'Role', { placeholder: 'e.g. WordPress developer & SEO specialist' })}
                    {text('tagline', 'Tagline', { textarea: true })}
                    <div className="flex items-center justify-between gap-3 rounded-[10px] bg-cream p-3">
                        <span className="flex flex-col gap-0.5">
                            <span className="text-[13.5px]">Accepting new projects</span>
                            <span className="text-xs text-muted">{accepting ? 'The site shows that you are available for work.' : 'The site shows that you are currently booked.'}</span>
                        </span>
                        <Toggle on={accepting} onChange={(v) => setSite('accepting_projects', v)} label="Accepting new projects" disabled={!canEdit} />
                    </div>
                </Card>

                <Card title="Contact & profiles">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {text('email', 'Public email', { type: 'email' })}
                        {text('phone', 'Phone', { type: 'tel' })}
                        {text('location', 'Location')}
                        {text('since', 'Working since', { placeholder: 'e.g. 2016' })}
                    </div>
                    {text('whatsapp', 'WhatsApp link', { type: 'url', placeholder: 'https://wa.me/…' })}
                    {text('github', 'GitHub', { type: 'url', placeholder: 'https://github.com/…' })}
                    {text('wordpress_org', 'WordPress.org profile', { type: 'url', placeholder: 'https://profiles.wordpress.org/…' })}
                    {text('linkedin', 'LinkedIn', { type: 'url', placeholder: 'https://www.linkedin.com/in/…' })}
                    {text('cv_url', 'CV (PDF) — shows the DOWNLOAD CV button on Home', { placeholder: '/images/uploads/…/cv.pdf (upload it in Media)' })}
                </Card>

                <Card title="SEO defaults">
                    <Field label="Title suffix" hint="Appended to page titles" error={errors['seoDefaults.title_suffix']}>
                        <Input value={suffix} maxLength={60} disabled={!canEdit} onChange={(e) => setSeo('title_suffix', e.target.value)} />
                    </Field>
                    <span className="rounded-lg bg-cream px-3 py-2 text-[12.5px] text-body">
                        Example: <span className="text-[#1A0DAB]">About{suffix}</span>
                    </span>
                    <Field label="Default social image" hint="Used when a page has none" error={errors['seoDefaults.og_image']}>
                        <span className="flex items-center gap-2.5">
                            <ImagePreview src={form.seo.og_image} size={56} />
                            <Input value={form.seo.og_image} placeholder="/images/…" disabled={!canEdit} onChange={(e) => setSeo('og_image', e.target.value.trim())} />
                        </span>
                    </Field>
                    <Field label="Twitter / X card" error={errors['seoDefaults.twitter_card']}>
                        <Select
                            value={form.seo.twitter_card}
                            disabled={!canEdit}
                            options={[
                                ['summary_large_image', 'Large image (summary_large_image)'],
                                ['summary', 'Small image (summary)'],
                            ]}
                            onChange={(e) => setSeo('twitter_card', e.target.value)}
                        />
                    </Field>
                </Card>

                <Card title="Enquiry notifications">
                    <Field label="Enquiries are emailed to">
                        <Input value={ownerEmail ?? ''} placeholder="Not set" readOnly disabled />
                    </Field>
                    <p className="m-0 text-[12.5px] leading-relaxed text-muted">
                        Every contact-form enquiry is saved in Inquiries and emailed to this address. It is set with <code className="rounded bg-cream px-1">OWNER_EMAIL</code> in the server’s{' '}
                        <code className="rounded bg-cream px-1">.env</code> file, not here, so it cannot be changed from the dashboard.
                    </p>
                    {!ownerEmail && (
                        <span className="flex items-center gap-1.5 rounded-lg bg-[#FFF6DA] px-2.5 py-2 text-[12.5px] text-[#6B4E00]">
                            <Ic name="circle-alert" size={13} />
                            No address is configured — enquiries are only stored in the dashboard.
                        </span>
                    )}
                </Card>

                <Card title="Brand assets">
                    <div className="grid grid-cols-2 gap-2.5">
                        <div className="relative grid aspect-square place-items-center rounded-[10px] bg-cream">
                            <img src="/images/brand/logo.png" alt="Logo" width={60} height={60} className="h-[60px] w-[60px] object-contain" />
                            <span className="absolute bottom-2 text-[11.5px] text-muted">Logo</span>
                        </div>
                        <div className="relative grid aspect-square place-items-center overflow-hidden rounded-[10px] bg-[#F4F5F8]">
                            {form.seo.og_image ? <img src={form.seo.og_image} alt="" className="h-full w-full object-contain p-2 pb-7" /> : <Ic name="image-off" size={20} />}
                            <span className="absolute bottom-2 left-0 right-0 text-center text-[11.5px] text-muted">Default social image</span>
                        </div>
                    </div>
                    <span className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted">
                        Colors:
                        {['#0D152C', '#17896A', '#3CC29A', '#F2C94C', '#F4F5F8'].map((c) => (
                            <span key={c} title={c} className="h-4 w-4 rounded border border-navy/10" style={{ background: c }} />
                        ))}
                        · Fonts: Syne, Lexend
                    </span>
                </Card>
            </div>
        </AdminLayout>
    );
}
