import { Btn, Confirm, Empty, Field, Input, useIsOwner } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { ago } from '@/lib/seoChecks';
import { router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

type Integration = { id: number; key: string; name: string; description: string | null; status: string; connected_at: string | null; has_value: boolean };
type Props = { integrations: Integration[] };

type Help = { icon: string; field: string; placeholder: string; help: string; pattern?: RegExp; patternMsg?: string; secret: boolean };

// What to paste for each integration. Values are stored encrypted and never sent back to the browser.
const HELP: Record<string, Help> = {
    search_console: {
        icon: 'search-check',
        field: 'Property URL or verification code',
        placeholder: 'https://example.com/ or the meta tag content',
        help: 'In Search Console choose Add property → URL prefix, then the “HTML tag” method and paste only the content="…" value. Or paste the property URL.',
        secret: false,
    },
    ga4: {
        icon: 'chart-column',
        field: 'Measurement ID',
        placeholder: 'G-XXXXXXXXXX',
        help: 'Google Analytics → Admin → Data streams → your web stream. Copy the Measurement ID that starts with “G-”.',
        pattern: /^G-[A-Z0-9]{4,}$/i,
        patternMsg: 'A GA4 Measurement ID looks like G-XXXXXXXXXX.',
        secret: false,
    },
    bing: {
        icon: 'globe',
        field: 'Verification code',
        placeholder: 'msvalidate.01 content value',
        help: 'Bing Webmaster Tools → Add site → “HTML Meta Tag”. Paste only the content="…" value of the msvalidate.01 tag.',
        secret: false,
    },
    indexnow: {
        icon: 'key-round',
        field: 'IndexNow key',
        placeholder: '8–128 characters: a–z, A–Z, 0–9, dashes',
        help: 'Any key you generate (for example at bing.com/indexnow). It is used to prove ownership when notifying search engines of changes.',
        pattern: /^[a-zA-Z0-9-]{8,128}$/,
        patternMsg: 'IndexNow keys are 8–128 characters of letters, numbers and dashes.',
        secret: true,
    },
    wordpress_org: {
        icon: 'package',
        field: 'Profile username',
        placeholder: 'your-wporg-username',
        help: 'Your WordPress.org profile username — the part after profiles.wordpress.org/.',
        secret: false,
    },
    github: {
        icon: 'github',
        field: 'Username',
        placeholder: 'your-github-username',
        help: 'Your GitHub username — the part after github.com/.',
        pattern: /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/,
        patternMsg: 'GitHub usernames use letters, numbers and single dashes.',
        secret: false,
    },
};

const FALLBACK: Help = { icon: 'plug', field: 'Value', placeholder: '', help: 'Paste the value provided by the service.', secret: true };

export default function Integrations({ integrations }: Props) {
    const isOwner = useIsOwner();
    const saved = integrations.filter((i) => i.has_value).length;

    return (
        <AdminLayout module="integrations">
            <div className="flex flex-col gap-3.5">
                <div className="flex flex-wrap items-start gap-2.5 rounded-[14px] border border-navy/[0.07] bg-white px-[18px] py-3.5 text-[13px] leading-normal text-body">
                    <Ic name="lock" size={16} className="mt-0.5 shrink-0" />
                    <span className="min-w-0 flex-1">
                        Values are stored encrypted on the server and are never shown again. “Saved” means the value is stored — the dashboard does not call the service to verify it.
                        {!isOwner && <strong className="font-medium"> Only the owner can change integrations.</strong>}
                    </span>
                    <span className="text-xs text-muted">
                        {saved} of {integrations.length} saved
                    </span>
                </div>
                {integrations.length === 0 ? (
                    <Empty icon="plug">No integrations are configured.</Empty>
                ) : (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-3.5">
                        {integrations.map((i) => (
                            <IntegrationCard key={i.id} integration={i} isOwner={isOwner} />
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

function IntegrationCard({ integration: i, isOwner }: { integration: Integration; isOwner: boolean }) {
    const h = HELP[i.key] ?? FALLBACK;
    const form = useForm({ value: '' });
    const [confirm, setConfirm] = useState(false);
    const [disconnecting, setDisconnecting] = useState(false);
    const v = form.data.value.trim();
    const formatWarn = v && h.pattern && !h.pattern.test(v) ? h.patternMsg : undefined;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!v) return;
        form.transform(() => ({ value: v }));
        form.put(`/admin/integrations/${i.id}`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    const disconnect = () => {
        setConfirm(false);
        setDisconnecting(true);
        router.put(`/admin/integrations/${i.id}`, { disconnect: true }, { preserveScroll: true, onFinish: () => setDisconnecting(false) });
    };

    return (
        <section className="flex flex-col gap-3 rounded-[14px] border border-navy/[0.07] bg-white p-5" aria-labelledby={`int-${i.id}`}>
            <span className="flex items-center justify-between gap-2">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream">
                    <Ic name={h.icon} size={20} />
                </span>
                <span
                    className={`flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-[11.5px] ${i.has_value ? 'bg-mint-soft text-teal' : 'bg-cream text-muted'}`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${i.has_value ? 'bg-teal' : 'bg-muted'}`} />
                    {i.has_value ? 'Saved' : 'Not connected'}
                </span>
            </span>
            <h2 id={`int-${i.id}`} className="m-0 font-display text-base font-semibold">
                {i.name}
            </h2>
            {i.description && <span className="text-[13px] leading-[1.55] text-muted">{i.description}</span>}
            {i.has_value && (
                <span className="flex items-center gap-1.5 text-xs text-body">
                    <Ic name="lock" size={13} />A value is saved{i.connected_at ? ` · ${ago(i.connected_at)}` : ''} · not verified
                </span>
            )}
            <form onSubmit={submit} className="mt-auto flex flex-col gap-2.5">
                <Field label={i.has_value ? `Replace ${h.field.toLowerCase()}` : h.field} error={form.errors.value || formatWarn}>
                    <Input
                        type={h.secret ? 'password' : 'text'}
                        value={form.data.value}
                        onChange={(e) => form.setData('value', e.target.value)}
                        placeholder={isOwner ? h.placeholder : 'Owner only'}
                        disabled={!isOwner}
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={500}
                    />
                </Field>
                <span className="text-[11.5px] leading-normal text-muted">{h.help}</span>
                {isOwner && (
                    <span className="flex flex-wrap gap-2">
                        <Btn type="submit" variant="dark" small icon="save" disabled={form.processing || !v}>
                            {form.processing ? 'Saving…' : i.has_value ? 'Replace' : 'Save'}
                        </Btn>
                        {(i.has_value || i.status !== 'disconnected') && (
                            <Btn variant="ghost" small onClick={() => setConfirm(true)} disabled={disconnecting}>
                                {disconnecting ? 'Disconnecting…' : 'Disconnect'}
                            </Btn>
                        )}
                    </span>
                )}
            </form>
            <Confirm
                open={confirm}
                title={`Disconnect ${i.name}?`}
                body="The saved value is deleted from the server. You can paste it again later."
                confirmLabel="Disconnect"
                onCancel={() => setConfirm(false)}
                onConfirm={disconnect}
            />
        </section>
    );
}
