import { CountChip, SearchBox, queryOf, stripQuery } from '@/Components/Admin/Pages/shared';
import { Btn, Confirm, Drawer, Empty, Select, StatusPill, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { ago } from '@/lib/seoChecks';
import { router, usePage } from '@inertiajs/react';
import { ReactNode, useEffect, useMemo, useState } from 'react';

type Inquiry = {
    id: number;
    service: string;
    budget: string;
    timeline: string;
    name: string;
    email: string;
    website: string | null;
    message: string;
    status: string;
    read_at: string | null;
    created_at: string;
};

const opts = { preserveScroll: true, preserveState: true };

export default function Inquiries({ inquiries, statuses }: { inquiries: Inquiry[]; statuses: string[] }) {
    const canEdit = useCanEdit();
    const { url } = usePage();
    const [filter, setFilter] = useState<string>('all');
    const [q, setQ] = useState('');
    const [openId, setOpenId] = useState<number | null>(null);
    const [confirm, setConfirm] = useState(false);

    const open = inquiries.find((i) => i.id === openId) ?? null;
    const unread = inquiries.filter((i) => !i.read_at).length;

    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        return inquiries.filter(
            (i) =>
                (filter === 'all' || (filter === 'unread' ? !i.read_at : i.status === filter)) &&
                (!s || [i.name, i.email, i.service, i.message, i.website ?? ''].some((v) => v.toLowerCase().includes(s))),
        );
    }, [inquiries, filter, q]);

    const select = (i: Inquiry) => {
        setOpenId(i.id);
        if (!i.read_at && canEdit) router.patch(`/admin/inquiries/${i.id}`, { read: true }, opts);
    };

    // Deep link from the Overview: /admin/inquiries?open={id}
    useEffect(() => {
        const id = Number(queryOf(url).get('open'));
        const hit = id ? inquiries.find((i) => i.id === id) : undefined;
        if (hit) select(hit);
        if (id) stripQuery();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filters: [string, string, number][] = [
        ['all', 'All', inquiries.length],
        ['unread', 'Unread', unread],
        ...statuses.map((s): [string, string, number] => [s, s, inquiries.filter((i) => i.status === s).length]),
    ];

    return (
        <AdminLayout module="inquiries">
            <div className="flex flex-wrap items-center gap-2">
                {filters.map(([k, label, n]) => (
                    <CountChip key={k} label={label} n={n} on={filter === k} onClick={() => setFilter(k)} />
                ))}
                <div className="ml-auto w-full sm:w-auto sm:min-w-[260px]">
                    <SearchBox value={q} onChange={setQ} placeholder="Search enquiries…" />
                </div>
            </div>

            {inquiries.length === 0 ? (
                <Empty icon="inbox">No enquiries yet. Messages sent through the contact form appear here and are emailed to you.</Empty>
            ) : list.length === 0 ? (
                <Empty icon="search">No enquiries match.</Empty>
            ) : (
                <div className="overflow-hidden rounded-[14px] border border-navy/[0.07] bg-white">
                    {list.map((i, k) => (
                        <button
                            key={i.id}
                            type="button"
                            onClick={() => select(i)}
                            className={`flex w-full items-start gap-3 border-0 bg-transparent px-[18px] py-3.5 text-left text-navy transition-colors hover:bg-[#F8F9FB] ${k ? 'border-t border-solid border-navy/[0.07]' : ''}`}
                        >
                            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i.read_at ? 'bg-transparent' : 'bg-teal'}`} />
                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span className={`text-[14px] ${i.read_at ? '' : 'font-semibold'}`}>{i.name}</span>
                                    <span className="text-xs text-muted">{i.email}</span>
                                </span>
                                <span className="text-[12.5px] text-body">
                                    {i.service} · {i.budget} · {i.timeline}
                                </span>
                                <span className="line-clamp-1 text-[12.5px] text-muted">{i.message}</span>
                            </span>
                            <span className="flex shrink-0 flex-col items-end gap-1.5">
                                <span className="whitespace-nowrap text-[11.5px] text-muted">{ago(i.created_at)}</span>
                                <StatusPill status={i.status} />
                            </span>
                        </button>
                    ))}
                </div>
            )}

            <Drawer
                open={!!open}
                onClose={() => setOpenId(null)}
                kicker={open ? `Enquiry · ${new Date(open.created_at).toLocaleString()}` : ''}
                title={open?.name ?? ''}
                footer={
                    open && (
                        <div className="flex w-full flex-wrap items-center justify-between gap-2">
                            <Btn variant="ghost" icon="trash-2" onClick={() => setConfirm(true)} disabled={!canEdit}>
                                Delete
                            </Btn>
                            <a
                                href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: your ${open.service} enquiry`)}`}
                                className="inline-flex h-10 items-center gap-2 rounded-full bg-teal px-4 text-[13px] font-medium text-white hover:text-white"
                            >
                                <Ic name="reply" size={14} invert />
                                Reply by email
                            </a>
                        </div>
                    )
                }
            >
                {open && (
                    <>
                        <div className="flex flex-wrap items-end gap-3 rounded-[12px] bg-white p-4">
                            <label className="flex min-w-[160px] flex-1 flex-col gap-1.5 text-[13px] text-muted">
                                Status
                                <Select
                                    value={open.status}
                                    options={statuses.map((s): [string, string] => [s, s[0].toUpperCase() + s.slice(1)])}
                                    disabled={!canEdit}
                                    onChange={(e) => router.patch(`/admin/inquiries/${open.id}`, { status: e.target.value }, opts)}
                                />
                            </label>
                            <Btn
                                variant="ghost"
                                icon="mail"
                                disabled={!canEdit || !open.read_at}
                                onClick={() => router.patch(`/admin/inquiries/${open.id}`, { read: false }, { ...opts, onSuccess: () => setOpenId(null) })}
                            >
                                Mark unread
                            </Btn>
                        </div>
                        <dl className="m-0 grid grid-cols-1 gap-px overflow-hidden rounded-[12px] bg-navy/[0.07] sm:grid-cols-2">
                            <Item label="Name">{open.name}</Item>
                            <Item label="Email">
                                <a href={`mailto:${open.email}`} className="break-all text-teal">
                                    {open.email}
                                </a>
                            </Item>
                            <Item label="Service">{open.service}</Item>
                            <Item label="Website">
                                {open.website ? (
                                    <a href={/^https?:\/\//.test(open.website) ? open.website : `https://${open.website}`} target="_blank" rel="noreferrer noopener" className="break-all text-teal">
                                        {open.website}
                                    </a>
                                ) : (
                                    <span className="text-muted">—</span>
                                )}
                            </Item>
                            <Item label="Budget">{open.budget}</Item>
                            <Item label="Timeline">{open.timeline}</Item>
                            <Item label="Received">{new Date(open.created_at).toLocaleString()}</Item>
                            <Item label="Read">{open.read_at ? new Date(open.read_at).toLocaleString() : 'Unread'}</Item>
                        </dl>
                        <div className="flex flex-col gap-2 rounded-[12px] bg-white p-4">
                            <span className="text-[12px] text-muted">Message</span>
                            <p className="m-0 whitespace-pre-wrap break-words text-[14px] leading-relaxed">{open.message}</p>
                        </div>
                    </>
                )}
            </Drawer>

            <Confirm
                open={confirm && !!open}
                title={`Delete the enquiry from “${open?.name ?? ''}”?`}
                body="The enquiry is removed from the dashboard permanently. The copy that was emailed to you is not affected."
                onCancel={() => setConfirm(false)}
                onConfirm={() =>
                    open &&
                    router.delete(`/admin/inquiries/${open.id}`, {
                        ...opts,
                        onSuccess: () => {
                            setConfirm(false);
                            setOpenId(null);
                        },
                    })
                }
            />
        </AdminLayout>
    );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1 bg-white px-4 py-3">
            <dt className="text-[11.5px] text-muted">{label}</dt>
            <dd className="m-0 text-[13.5px]">{children}</dd>
        </div>
    );
}
