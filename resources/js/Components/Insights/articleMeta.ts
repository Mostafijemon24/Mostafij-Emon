import { Article } from '@/types/site';

/** "2026-03-12" -> "March 12, 2026". Fixed to UTC so server and browser render the same text. */
export const fmtDate = (d: string): string => {
    if (!d) return '';
    const date = new Date(`${d.slice(0, 10)}T00:00:00Z`);
    return Number.isNaN(date.getTime())
        ? d
        : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
};

export const slugify = (t: string): string =>
    t
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

/** Reading time, counted the way the design does: words in every block at 200 wpm, minimum 2. */
export const readMins = (a: Article): number => {
    const words = (a.blocks ?? []).reduce((n, [, v]) => {
        const text = typeof v === 'string' ? v : (JSON.stringify(v) ?? '');
        return n + text.split(/\s+/).length;
    }, 0);
    return Math.max(2, Math.round(words / 200));
};

export const articleHref = (a: Pick<Article, 'slug'>): string => `/insights/${a.slug}`;
