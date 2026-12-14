import { CheckItem, CheckList, CodePanel, CopyBtn, OpenLink } from '@/Components/Admin/Seo/bits';
import { Btn, Empty, Field, Select, Textarea, useCanEdit } from '@/Components/Admin/ui';
import AdminLayout from '@/Layouts/AdminLayout';
import { AdminPage } from '@/lib/seoChecks';
import { useForm } from '@inertiajs/react';
import { FormEvent, useEffect, useMemo, useState } from 'react';

type Node = Record<string, unknown> & { '@type'?: string | string[]; '@id'?: string };
type Graph = { '@context'?: string; '@graph'?: Node[] };
type Props = { pages: AdminPage[]; graphs: Record<string, Graph>; schemaTypes: string[] };

/** Extra JSON-LD as the server stores it: one object or a list of objects. */
function parseExtra(src: string): { nodes: Node[]; error: string | null } {
    if (!src.trim()) return { nodes: [], error: null };
    try {
        const v: unknown = JSON.parse(src);
        if (Array.isArray(v)) {
            if (!v.every((n) => n && typeof n === 'object' && !Array.isArray(n))) return { nodes: [], error: 'Every item in the array must be an object.' };
            return { nodes: v as Node[], error: null };
        }
        if (v && typeof v === 'object') return { nodes: [v as Node], error: null };
        return { nodes: [], error: 'Must be a JSON object or an array of objects.' };
    } catch (e) {
        return { nodes: [], error: e instanceof Error ? e.message : 'Invalid JSON.' };
    }
}

const typesOf = (n: Node) => (Array.isArray(n['@type']) ? n['@type'] : n['@type'] ? [n['@type']] : []);
const isPageNode = (n: Node) => typeof n['@id'] === 'string' && n['@id'].endsWith('#webpage');

export default function Schema({ pages, graphs, schemaTypes }: Props) {
    const [selectedId, setSelectedId] = useState<number | null>(pages[0]?.id ?? null);
    useEffect(() => {
        const id = Number(new URLSearchParams(window.location.search).get('page'));
        if (id && pages.some((p) => p.id === id)) setSelectedId(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const page = pages.find((p) => p.id === selectedId) ?? pages[0];

    return (
        <AdminLayout module="schema">
            {!page ? (
                <Empty icon="braces">No pages yet.</Empty>
            ) : (
                <SchemaEditor
                    key={page.id}
                    page={page}
                    pages={pages}
                    graph={graphs[String(page.id)] ?? {}}
                    schemaTypes={schemaTypes}
                    onPick={setSelectedId}
                />
            )}
        </AdminLayout>
    );
}

function SchemaEditor({ page, pages, graph, schemaTypes, onPick }: { page: AdminPage; pages: AdminPage[]; graph: Graph; schemaTypes: string[]; onPick: (id: number) => void }) {
    const canEdit = useCanEdit();
    const form = useForm({ schema_type: page.schema_type, schema_json: page.schema_json });
    const extra = parseExtra(form.data.schema_json);

    // The server graph is the saved version: [Person, WebSite, page node, (breadcrumbs, page nodes…), saved extras].
    // For a live preview, swap the page node's type and replace the saved extras with the draft.
    const preview = useMemo<Graph>(() => {
        const saved = graph['@graph'] ?? [];
        const savedExtraCount = parseExtra(page.schema_json).nodes.length;
        const base = saved.slice(0, saved.length - savedExtraCount);
        const nodes = base.map((n) => (isPageNode(n) ? { ...n, '@type': form.data.schema_type } : n));
        return { ...graph, '@graph': [...nodes, ...extra.nodes] };
    }, [graph, page.schema_json, form.data.schema_type, extra.nodes]);

    const json = JSON.stringify(preview, null, 2);
    const nodes = preview['@graph'] ?? [];
    const pageNode = nodes.find(isPageNode);
    const person = nodes.find((n) => typesOf(n).includes('Person'));
    let roundTrip = true;
    try {
        JSON.parse(json);
    } catch {
        roundTrip = false;
    }

    const isHome = page.route === '/';
    const validation: CheckItem[] = [
        { ok: roundTrip && !extra.error, label: extra.error ? 'Extra JSON-LD does not parse — fix it before saving' : 'JSON-LD parses as valid JSON' },
        { ok: preview['@context'] === 'https://schema.org', label: 'Has @context https://schema.org' },
        { ok: !!person && !!person.name, label: person ? 'Person node is present with a name' : 'No Person node' },
        { ok: nodes.some((n) => typesOf(n).includes('WebSite')), label: 'WebSite node is present' },
        {
            ok: !!pageNode && typesOf(pageNode).includes(form.data.schema_type),
            label: pageNode ? `Page node is a ${form.data.schema_type}` : 'No page node found',
        },
        { ok: !!pageNode?.description, label: pageNode?.description ? 'Page node has a description' : 'Page node has no description (add a meta description in SEO)' },
        isHome
            ? { ok: true, label: 'BreadcrumbList not needed on the home page' }
            : { ok: nodes.some((n) => typesOf(n).includes('BreadcrumbList')), label: nodes.some((n) => typesOf(n).includes('BreadcrumbList')) ? 'BreadcrumbList is present' : 'No BreadcrumbList in this graph' },
    ];
    const passed = validation.filter((c) => c.ok).length;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (extra.error) return;
        form.put(`/admin/seo/${page.id}`, { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    const pretty = () => {
        if (!extra.error && form.data.schema_json.trim()) {
            const v: unknown = JSON.parse(form.data.schema_json);
            form.setData('schema_json', JSON.stringify(v, null, 2));
        }
    };

    return (
        <div className="flex flex-wrap items-start gap-4">
            <form onSubmit={submit} className="flex min-w-0 flex-[1_1_280px] flex-col gap-3 rounded-[14px] border border-navy/[0.07] bg-white p-5 md:max-w-[400px]">
                <Field label="Page">
                    <Select value={String(page.id)} onChange={(e) => onPick(Number(e.target.value))} options={pages.map((p) => [String(p.id), `${p.title} (${p.route})`] as [string, string])} />
                </Field>

                <span className="text-[12.5px] text-muted" id="schema-type-label">
                    Schema type
                </span>
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-labelledby="schema-type-label">
                    {schemaTypes.map((t) => {
                        const on = t === form.data.schema_type;
                        return (
                            <button
                                key={t}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                disabled={!canEdit}
                                onClick={() => form.setData('schema_type', t)}
                                className={`h-[34px] rounded-full border px-3 text-[12.5px] disabled:cursor-not-allowed ${on ? 'border-navy bg-navy text-white' : 'border-navy/[0.12] bg-white text-navy'}`}
                            >
                                {t}
                            </button>
                        );
                    })}
                </div>
                {form.errors.schema_type && <span className="text-xs text-danger">{form.errors.schema_type}</span>}

                <Field
                    label="Extra JSON-LD (optional)"
                    hint={
                        form.data.schema_json.trim() ? (
                            <button type="button" onClick={pretty} disabled={!!extra.error || !canEdit} className="border-0 bg-transparent p-0 text-[11.5px] text-teal underline disabled:opacity-50">
                                Format
                            </button>
                        ) : undefined
                    }
                    error={form.errors.schema_json || extra.error || undefined}
                >
                    <Textarea
                        rows={8}
                        spellCheck={false}
                        value={form.data.schema_json}
                        onChange={(e) => form.setData('schema_json', e.target.value)}
                        disabled={!canEdit}
                        placeholder={'{\n  "@type": "FAQPage",\n  "mainEntity": []\n}'}
                        className="font-mono text-[12.5px]"
                    />
                </Field>
                <span className="text-[11.5px] leading-normal text-muted">An object or an array of objects. Each one is added to this page's @graph after the generated nodes.</span>

                <div className="flex flex-wrap items-center gap-2">
                    <Btn type="submit" small icon="save" disabled={!canEdit || form.processing || !form.isDirty || !!extra.error}>
                        {form.processing ? 'Saving…' : 'Save schema'}
                    </Btn>
                    {form.isDirty && <span className="text-[11.5px] text-[#6B4E00]">Unsaved — preview shows the draft</span>}
                </div>

                <div className="flex flex-col gap-1.5 border-t border-navy/[0.07] pt-2.5">
                    <span className="flex items-center justify-between text-[13.5px] font-medium">
                        Validation
                        <span className={`text-[12.5px] font-normal ${passed === validation.length ? 'text-teal' : 'text-[#6B4E00]'}`}>
                            {passed} / {validation.length}
                        </span>
                    </span>
                    <CheckList items={validation} compact />
                    <span className="text-[11.5px] leading-normal text-muted">Basic structural checks only. Use Google's Rich Results Test for eligibility.</span>
                </div>
            </form>

            <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-3">
                <CodePanel
                    title={
                        <>
                            JSON-LD preview <span className="text-[11.5px] text-muted">· {page.route}</span>
                        </>
                    }
                    aside={
                        <>
                            <OpenLink href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(page.url)}`}>Test in Google Rich Results</OpenLink>
                            <CopyBtn text={json} />
                        </>
                    }
                    maxH="max-h-[560px]"
                    wrap={false}
                >
                    {json}
                </CodePanel>
                {page.status === 'draft' && <span className="text-[12px] text-muted">This page is a draft — Google's test can only fetch published pages.</span>}
            </div>
        </div>
    );
}
