import { CountChip, SearchBox, bytes, queryOf, stripQuery } from '@/Components/Admin/Pages/shared';
import { Btn, Confirm, Drawer, Empty, Field, Input, Textarea, useCanEdit } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { router, usePage } from '@inertiajs/react';
import { DragEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react';

type MediaItem = {
    id: number;
    path: string;
    type: string;
    folder: string | null;
    alt: string | null;
    title: string | null;
    caption: string | null;
    width: number | null;
    height: number | null;
    bytes: number | null;
    source: string | null;
    license: string | null;
    created_at: string | null;
};
type Form = { alt: string; title: string; caption: string; license: string };

const MISSING = '__missing';
const ALLOWED = /\.(jpe?g|png|webp|avif|gif|svg|pdf)$/i;
const MAX_FILES = 20;
const MAX_BYTES = 8 * 1024 * 1024;
const isUpload = (m: MediaItem) => m.path.startsWith('/images/uploads/');

export default function Media({ media, folders }: { media: MediaItem[]; folders: string[] }) {
    const canEdit = useCanEdit();
    const { url } = usePage();
    const [filter, setFilter] = useState<string>('all');
    const [q, setQ] = useState('');
    const [openId, setOpenId] = useState<number | null>(null);
    const [form, setForm] = useState<Form>({ alt: '', title: '', caption: '', license: '' });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [copied, setCopied] = useState(false);
    const [pct, setPct] = useState<number | null>(null);
    const [uploadErr, setUploadErr] = useState<string[]>([]);
    const [drag, setDrag] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (queryOf(url).get('filter') === 'missing-alt') {
            setFilter(MISSING);
            stripQuery();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const noAlt = (m: MediaItem) => !m.alt?.trim();
    const missingCount = media.filter(noAlt).length;
    const open = media.find((m) => m.id === openId) ?? null;

    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        return media.filter(
            (m) =>
                (filter === 'all' || (filter === MISSING ? noAlt(m) : m.folder === filter)) &&
                (!s || [m.path, m.alt ?? '', m.title ?? '', m.caption ?? ''].some((v) => v.toLowerCase().includes(s))),
        );
    }, [media, filter, q]);

    const select = (m: MediaItem) => {
        setOpenId(m.id);
        setForm({ alt: m.alt ?? '', title: m.title ?? '', caption: m.caption ?? '', license: m.license ?? '' });
        setErrors({});
        setCopied(false);
    };

    const save = () =>
        open &&
        router.put(`/admin/media/${open.id}`, form, {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onError: (e) => setErrors(e),
            onSuccess: () => setOpenId(null),
        });

    const copy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            /* clipboard unavailable: the path stays selectable in the field */
        }
    };

    const upload = (list: FileList | File[] | null) => {
        const files = Array.from(list ?? []);
        if (!files.length || !canEdit) return;
        const problems: string[] = [];
        if (files.length > MAX_FILES) problems.push(`Upload at most ${MAX_FILES} files at a time.`);
        files.forEach((f) => {
            if (!ALLOWED.test(f.name)) problems.push(`${f.name}: only JPG, PNG, WebP, AVIF, GIF or SVG images.`);
            else if (f.size > MAX_BYTES) problems.push(`${f.name}: larger than 8 MB.`);
        });
        setUploadErr(problems);
        if (problems.length) return;
        router.post(
            '/admin/media',
            { files },
            {
                forceFormData: true,
                preserveScroll: true,
                preserveState: true,
                onStart: () => setPct(0),
                onProgress: (p) => setPct(p?.percentage ?? null),
                onError: (e) => setUploadErr(Object.values(e)),
                onSuccess: () => setFilter('uploads'),
                onFinish: () => {
                    setPct(null);
                    if (fileRef.current) fileRef.current.value = '';
                },
            },
        );
    };

    const onDrop = (e: DragEvent) => {
        e.preventDefault();
        setDrag(false);
        upload(e.dataTransfer.files);
    };

    const chips: [string, string, number][] = [['all', 'All', media.length], ...folders.map((f): [string, string, number] => [f, f, media.filter((m) => m.folder === f).length]), [MISSING, 'Missing alt', missingCount]];

    return (
        <AdminLayout
            module="media"
            actions={
                <Btn icon="upload" onClick={() => fileRef.current?.click()} disabled={!canEdit || pct !== null}>
                    Upload
                </Btn>
            }
        >
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    if (canEdit) setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                className={`flex flex-col items-center gap-2 rounded-[14px] border-2 border-dashed p-5 text-center transition-colors ${drag ? 'border-teal bg-mint-soft' : 'border-navy/[0.14] bg-white'}`}
            >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-cream">
                    <Ic name="upload" size={18} />
                </span>
                <span className="text-[13.5px]">
                    Drop images here or{' '}
                    <label className={`text-teal underline ${canEdit ? 'cursor-pointer' : 'pointer-events-none opacity-50'}`}>
                        choose files
                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml,application/pdf" multiple className="sr-only" disabled={!canEdit} onChange={(e) => upload(e.target.files)} />
                    </label>
                </span>
                <span className="text-xs text-muted">JPG, PNG, WebP, AVIF, GIF or SVG · up to 8 MB each · {MAX_FILES} files at a time · saved to /images/uploads</span>
                {pct !== null && (
                    <div className="flex w-full max-w-[420px] items-center gap-3 text-[13px]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
                        <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-teal border-r-transparent" />
                        Uploading…
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F4F5F8]">
                            <span className="block h-full bg-teal transition-[width] duration-200" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="w-9 text-right text-xs text-muted">{pct}%</span>
                    </div>
                )}
                {uploadErr.length > 0 && (
                    <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-xs text-danger" role="alert">
                        {uploadErr.map((e) => (
                            <li key={e}>{e}</li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {chips.map(([k, label, n]) => (
                    <CountChip key={k} label={label} n={n} on={filter === k} onClick={() => setFilter(k)} />
                ))}
                <div className="ml-auto w-full sm:w-auto sm:min-w-[260px]">
                    <SearchBox value={q} onChange={setQ} placeholder="Search media…" />
                </div>
            </div>

            {list.length === 0 ? (
                <Empty icon="images">{media.length ? 'No files match.' : 'No media yet. Upload images above.'}</Empty>
            ) : (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
                    {list.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => select(m)}
                            aria-label={`${m.title || m.path.split('/').pop()}${noAlt(m) ? ' — missing alt text' : ''}`}
                            className={`relative aspect-square overflow-hidden rounded-[10px] border-2 bg-cream p-0 ${openId === m.id ? 'border-teal' : 'border-transparent hover:border-navy/15'}`}
                        >
                            <img src={m.path} alt={m.alt ?? ''} loading="lazy" className="h-full w-full object-contain p-2" />
                            {noAlt(m) && <span className="absolute left-1.5 top-1.5 flex h-[22px] items-center rounded-full bg-[#FFF6DA] px-2 text-[11px] text-[#6B4E00]">No alt</span>}
                        </button>
                    ))}
                </div>
            )}

            <Drawer
                open={!!open}
                onClose={() => setOpenId(null)}
                kicker={open ? `${open.folder ?? 'media'} · ${open.source ?? ''}` : ''}
                title={open?.path.split('/').pop() ?? ''}
                footer={
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                        <Btn variant="ghost" icon="trash-2" onClick={() => setConfirm(true)} disabled={!canEdit}>
                            Delete
                        </Btn>
                        <span className="flex gap-2">
                            <Btn variant="ghost" onClick={() => setOpenId(null)}>
                                Cancel
                            </Btn>
                            <Btn onClick={save} disabled={!canEdit || saving}>
                                {saving ? 'Saving…' : 'Save details'}
                            </Btn>
                        </span>
                    </div>
                }
            >
                {open && (
                    <>
                        <div className="grid aspect-[16/10] place-items-center overflow-hidden rounded-[12px] border border-navy/[0.07] bg-[#F4F5F8]">
                            <img src={open.path} alt={open.alt ?? ''} className="h-full w-full object-contain p-3" />
                        </div>
                        <div className="flex flex-col gap-2 rounded-[12px] bg-white p-4 text-[13px]">
                            <div className="flex items-center gap-2">
                                <Input value={open.path} readOnly aria-label="File path" onFocus={(e) => e.target.select()} />
                                <Btn variant="ghost" small icon={copied ? 'check' : 'copy'} onClick={() => copy(open.path)}>
                                    {copied ? 'Copied' : 'Copy'}
                                </Btn>
                            </div>
                            <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
                                <Meta label="Dimensions">{open.width && open.height ? `${open.width} × ${open.height}` : '—'}</Meta>
                                <Meta label="Size">{bytes(open.bytes)}</Meta>
                                <Meta label="Folder">{open.folder ?? '—'}</Meta>
                                <Meta label="Source">{open.source ?? '—'}</Meta>
                            </dl>
                            <a href={open.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 self-start text-[12.5px] text-teal">
                                <Ic name="external-link" size={12} />
                                Open original
                            </a>
                        </div>
                        <Field
                            label="Alt text"
                            hint={<span className={form.alt.trim() ? '' : 'text-[#6B4E00]'}>{form.alt.trim() ? `${form.alt.length} / 255` : 'Missing — describe what the image shows'}</span>}
                            error={errors.alt}
                        >
                            <Textarea rows={2} value={form.alt} maxLength={255} disabled={!canEdit} onChange={(e) => setForm({ ...form, alt: e.target.value })} />
                        </Field>
                        <Field label="Title" error={errors.title}>
                            <Input value={form.title} maxLength={255} disabled={!canEdit} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </Field>
                        <Field label="Caption" error={errors.caption}>
                            <Textarea rows={2} value={form.caption} maxLength={1000} disabled={!canEdit} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
                        </Field>
                        <Field label="License / credit" error={errors.license}>
                            <Input value={form.license} maxLength={255} disabled={!canEdit} onChange={(e) => setForm({ ...form, license: e.target.value })} />
                        </Field>
                    </>
                )}
            </Drawer>

            <Confirm
                open={confirm && !!open}
                title={`Delete “${open?.path.split('/').pop() ?? ''}”?`}
                body={
                    open && isUpload(open)
                        ? 'This file was uploaded here, so it is removed from the library and deleted from the server. Pages that still use it will show a broken image.'
                        : 'This is one of the site’s own images: it is removed from the media library only. The file stays on disk and pages that use it keep working. Only uploaded files are deleted from disk.'
                }
                onCancel={() => setConfirm(false)}
                onConfirm={() =>
                    open &&
                    router.delete(`/admin/media/${open.id}`, {
                        preserveScroll: true,
                        preserveState: true,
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

function Meta({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-col">
            <dt className="text-[11.5px] text-muted">{label}</dt>
            <dd className="m-0 truncate">{children}</dd>
        </div>
    );
}
