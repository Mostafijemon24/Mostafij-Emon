// On-page SEO checks shared by the dashboard (Overview, Pages and SEO modules). Ported from the
// design prototype; the prototype's fake word-count check is replaced by an H1 check, because
// word counts of the built pages are not known to the server.

export type AdminPage = {
    id: number;
    title: string;
    h1: string | null;
    route: string;
    slug: string;
    template: string;
    status: 'draft' | 'published';
    blocks: [string, string | string[]][];
    editable_body: boolean;
    updated_at: string | null;
    url: string;
    seo_title: string;
    meta_description: string;
    focus_keyphrase: string;
    canonical: string;
    robots_index: boolean;
    robots_follow: boolean;
    og_title: string;
    og_image: string;
    schema_type: string;
    schema_json: string;
};

export type Check = { ok: boolean; label: string };

export function checks(p: AdminPage): Check[] {
    const kp = (p.focus_keyphrase || '').toLowerCase().trim();
    const t = p.seo_title || '';
    const d = p.meta_description || '';
    const has = (s: string) => !!kp && s.toLowerCase().includes(kp);
    const lastSegment = p.slug.split('/').pop() || '';
    return [
        { ok: t.length >= 30 && t.length <= 60, label: t ? `SEO title length is ${t.length} characters${t.length > 60 ? ' — too long' : t.length < 30 ? ' — too short' : ''}` : 'SEO title is missing' },
        { ok: d.length >= 120 && d.length <= 160, label: d ? `Meta description is ${d.length} characters${d.length > 160 ? ' — may be truncated' : d.length < 120 ? ' — a little short' : ''}` : 'Meta description is missing' },
        { ok: !!kp, label: kp ? 'Focus keyphrase is set' : 'No focus keyphrase set' },
        { ok: has(t), label: 'Keyphrase appears in the SEO title' },
        { ok: has(d), label: 'Keyphrase appears in the meta description' },
        { ok: has(p.h1 || p.title || ''), label: 'Keyphrase appears in the H1' },
        { ok: /^[a-z0-9-]{1,40}$/.test(lastSegment), label: 'Slug is short, lowercase and hyphenated' },
        { ok: !!p.canonical, label: 'Canonical URL is set' },
        { ok: p.status !== 'published' || p.robots_index, label: 'Published page is indexable' },
        { ok: !!p.og_image, label: 'Social preview image is set' },
        { ok: !!p.schema_type, label: 'Structured data type is assigned' },
        { ok: !!(p.h1 || p.title), label: 'Page has an H1' },
    ];
}

export const scoreOf = (p: AdminPage) => {
    const c = checks(p);
    return Math.round((c.filter((x) => x.ok).length / c.length) * 100);
};

export const scoreColor = (s: number) => (s >= 80 ? '#17896A' : s >= 55 ? '#D9A21B' : '#B3261E');

export const SCHEMA_TYPES = ['WebPage', 'ProfilePage', 'CollectionPage', 'Service', 'SoftwareApplication', 'Article', 'ContactPage'];

/** "3h ago" style relative time for dashboard lists. */
export function ago(iso: string | null): string {
    if (!iso) return '—';
    const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
}
