import { Btn, Card, Confirm, Empty, Field, Input, Select, useIsOwner } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { ago } from '@/lib/seoChecks';
import { PageProps } from '@/types';
import { router, useForm, usePage } from '@inertiajs/react';
import { FormEvent, useMemo, useState } from 'react';

type LogEntry = { id: number; user_id: number | null; action: string; subject: string | null; ip: string | null; created_at: string; user: { id: number; name: string } | null };
type Role = 'owner' | 'editor' | 'viewer';
type AdminUser = { id: number; name: string; email: string; role: Role; created_at: string | null };
type Props = { log: LogEntry[]; users: AdminUser[]; roles: Role[] };

const SUBJECT_ICON: Record<string, string> = {
    SEO: 'search-check',
    'AI search': 'sparkles',
    Technical: 'wrench',
    Security: 'shield-check',
    Integrations: 'plug',
    Site: 'settings',
    Pages: 'file-text',
    Content: 'library',
    Media: 'images',
    Inquiries: 'inbox',
};

const ROLE_INFO: [Role, string, string][] = [
    ['owner', 'crown', 'Full access, including integrations, backups and users.'],
    ['editor', 'pen-line', 'Pages, content, media, SEO and site settings.'],
    ['viewer', 'eye', 'Read-only access to the dashboard.'],
];

const PAGE = 50;

export default function Audit({ log, users, roles }: Props) {
    const isOwner = useIsOwner();
    const [kind, setKind] = useState('All');
    const [q, setQ] = useState('');
    const [limit, setLimit] = useState(PAGE);

    const kinds = useMemo(() => ['All', ...Array.from(new Set(log.map((l) => l.subject ?? 'Other'))).sort()], [log]);
    const filtered = log.filter((l) => {
        if (kind !== 'All' && (l.subject ?? 'Other') !== kind) return false;
        const s = q.trim().toLowerCase();
        return !s || l.action.toLowerCase().includes(s) || (l.user?.name ?? '').toLowerCase().includes(s);
    });

    return (
        <AdminLayout module="audit">
            <div className="flex flex-wrap items-start gap-4">
                <div className="min-w-0 flex-[999_1_480px] overflow-hidden rounded-[14px] border border-navy/[0.07] bg-white">
                    <div className="flex flex-col gap-2.5 px-[18px] py-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <h2 className="m-0 font-display text-base font-semibold">Audit log</h2>
                            <span className="text-xs text-muted">Latest {log.length} actions</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by kind">
                            {kinds.map((k) => {
                                const on = k === kind;
                                return (
                                    <button
                                        key={k}
                                        type="button"
                                        role="tab"
                                        aria-selected={on}
                                        onClick={() => {
                                            setKind(k);
                                            setLimit(PAGE);
                                        }}
                                        className={`h-[30px] rounded-full border px-2.5 text-xs ${on ? 'border-navy bg-navy text-white' : 'border-navy/[0.12] bg-white text-navy'}`}
                                    >
                                        {k}
                                    </button>
                                );
                            })}
                        </div>
                        <label className="relative block">
                            <span className="sr-only">Search the log</span>
                            <Ic name="search" size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search actions or people" className="pl-9" type="search" />
                        </label>
                    </div>
                    {filtered.length === 0 ? (
                        <div className="border-t border-navy/[0.07] p-[18px]">
                            <Empty icon="activity">{log.length ? 'Nothing matches this filter.' : 'No activity recorded yet.'}</Empty>
                        </div>
                    ) : (
                        <ul className="m-0 list-none p-0">
                            {filtered.slice(0, limit).map((l) => (
                                <li key={l.id} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 border-t border-navy/[0.07] px-[18px] py-2.5">
                                    <span className="grid h-7 w-7 place-items-center rounded-full bg-cream">
                                        <Ic name={SUBJECT_ICON[l.subject ?? ''] ?? 'activity'} size={13} />
                                    </span>
                                    <span className="flex min-w-0 flex-col gap-px">
                                        <span className="break-words text-[13.5px]">{l.action}</span>
                                        <span className="text-[11.5px] text-muted">
                                            {l.user?.name ?? 'Unknown user'} · {l.subject ?? 'Other'}
                                            {isOwner && l.ip ? ` · ${l.ip}` : ''}
                                        </span>
                                    </span>
                                    <time dateTime={l.created_at} title={new Date(l.created_at).toLocaleString()} className="whitespace-nowrap text-[11.5px] text-muted">
                                        {ago(l.created_at)}
                                    </time>
                                </li>
                            ))}
                        </ul>
                    )}
                    {filtered.length > limit && (
                        <div className="border-t border-navy/[0.07] px-[18px] py-3 text-center">
                            <Btn variant="ghost" small onClick={() => setLimit((n) => n + PAGE)}>
                                Show more ({filtered.length - limit} left)
                            </Btn>
                        </div>
                    )}
                </div>

                <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-4 md:max-w-[400px]">
                    {isOwner && (
                        <Card title={<span className="text-base">Backups</span>}>
                            <span className="text-[12.5px] leading-normal text-muted">
                                Downloads every page, SEO setting, collection item, media record, redirect, menu item, setting and inquiry as one JSON file. Passwords and integration secrets are not included.
                            </span>
                            <a
                                href="/admin/audit/backup"
                                className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-full bg-teal px-4 text-[13px] font-medium text-white no-underline"
                            >
                                <Ic name="download" size={14} invert />
                                Download content backup
                            </a>
                            <span className="text-[11.5px] text-muted">Each download is recorded in the audit log. Database files and uploads are not part of this backup.</span>
                        </Card>
                    )}
                    <Card title={<span className="text-base">Users &amp; roles</span>}>
                        <ul className="m-0 flex list-none flex-col p-0">
                            {ROLE_INFO.filter(([r]) => roles.includes(r)).map(([r, icon, d]) => (
                                <li key={r} className="flex gap-2.5 border-t border-navy/[0.07] py-2">
                                    <Ic name={icon} size={16} className="mt-0.5 shrink-0" />
                                    <span className="flex flex-col gap-0.5">
                                        <span className="text-[13.5px] capitalize">{r}</span>
                                        <span className="text-xs text-muted">{d}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                        {isOwner ? <UserManager users={users} roles={roles} /> : <span className="text-xs text-muted">Only the owner can manage users.</span>}
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}

function UserManager({ users, roles }: { users: AdminUser[]; roles: Role[] }) {
    const me = usePage<PageProps>().props.auth.user;
    const [removing, setRemoving] = useState<AdminUser | null>(null);
    const [busy, setBusy] = useState<number | null>(null);
    const [adding, setAdding] = useState(false);
    const form = useForm({ name: '', email: '', role: 'editor' as Role, password: '' });

    const changeRole = (u: AdminUser, role: Role) => {
        setBusy(u.id);
        router.put(`/admin/audit/users/${u.id}`, { role }, { preserveScroll: true, onFinish: () => setBusy(null) });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/audit/users', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setAdding(false);
            },
        });
    };

    return (
        <div className="flex flex-col gap-2 border-t border-navy/[0.07] pt-3">
            <span className="text-[13.5px] font-medium">People with access ({users.length})</span>
            <ul className="m-0 flex list-none flex-col p-0">
                {users.map((u) => {
                    const self = u.id === me?.id;
                    return (
                        <li key={u.id} className="flex flex-wrap items-center gap-2 border-t border-navy/[0.06] py-2.5">
                            <span className="flex min-w-0 flex-1 basis-[160px] flex-col">
                                <span className="truncate text-[13.5px]">
                                    {u.name}
                                    {self && <span className="text-muted"> (you)</span>}
                                </span>
                                <span className="truncate text-[11.5px] text-muted">{u.email}</span>
                            </span>
                            <Select
                                aria-label={`Role for ${u.name}`}
                                value={u.role}
                                onChange={(e) => changeRole(u, e.target.value as Role)}
                                disabled={self || busy === u.id}
                                title={self ? 'You cannot change your own role' : undefined}
                                options={roles.map((r) => [r, r[0].toUpperCase() + r.slice(1)] as [string, string])}
                                className="h-9 w-[110px] text-[13px]"
                            />
                            <button
                                type="button"
                                onClick={() => setRemoving(u)}
                                disabled={self}
                                aria-label={`Remove ${u.name}`}
                                title={self ? 'You cannot remove your own account' : undefined}
                                className="grid h-9 w-9 place-items-center rounded-[10px] border border-navy/10 bg-white disabled:opacity-40"
                            >
                                <Ic name="user-x" size={14} />
                            </button>
                        </li>
                    );
                })}
            </ul>

            {adding ? (
                <form onSubmit={submit} className="flex flex-col gap-2.5 rounded-[12px] bg-cream p-3.5">
                    <span className="text-[13.5px] font-medium">Add a user</span>
                    <Field label="Name" error={form.errors.name}>
                        <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required maxLength={120} autoComplete="off" />
                    </Field>
                    <Field label="Email" error={form.errors.email}>
                        <Input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} required maxLength={190} autoComplete="off" />
                    </Field>
                    <Field label="Role" error={form.errors.role}>
                        <Select value={form.data.role} onChange={(e) => form.setData('role', e.target.value as Role)} options={roles.map((r) => [r, r[0].toUpperCase() + r.slice(1)] as [string, string])} />
                    </Field>
                    <Field label="Temporary password" hint="At least 8 characters" error={form.errors.password}>
                        <Input type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} required minLength={8} autoComplete="new-password" />
                    </Field>
                    <span className="text-[11.5px] leading-normal text-muted">Share the password privately; they can change it from their profile after signing in.</span>
                    <span className="flex gap-2">
                        <Btn type="submit" small icon="user-plus" disabled={form.processing}>
                            {form.processing ? 'Adding…' : 'Add user'}
                        </Btn>
                        <Btn
                            variant="ghost"
                            small
                            onClick={() => {
                                form.reset();
                                form.clearErrors();
                                setAdding(false);
                            }}
                        >
                            Cancel
                        </Btn>
                    </span>
                </form>
            ) : (
                <Btn variant="ghost" small icon="user-plus" onClick={() => setAdding(true)} className="self-start">
                    Add user
                </Btn>
            )}

            <Confirm
                open={!!removing}
                title="Remove user?"
                body={removing ? `${removing.name} (${removing.email}) will lose access to the dashboard. Their past activity stays in the log.` : ''}
                confirmLabel="Remove"
                onCancel={() => setRemoving(null)}
                onConfirm={() => {
                    if (removing) router.delete(`/admin/audit/users/${removing.id}`, { preserveScroll: true });
                    setRemoving(null);
                }}
            />
        </div>
    );
}
