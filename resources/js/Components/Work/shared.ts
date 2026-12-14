import { Project } from '@/types/site';

export type Feat = { icon: string; t: string; d: string; delay: number };

export const workHref = (p: Pick<Project, 'slug'>) => `/work/${p.slug}`;

/**
 * "What was built" rows. The records carry them as [icon, title, text] tuples (as in the
 * prototype's site-data.js); anything else is skipped rather than guessed at.
 */
export function featsOf(p: Project | undefined): Feat[] {
    const raw: unknown[] = p && Array.isArray(p.feats) ? p.feats : [];
    return raw
        .filter((f): f is [string, string, string] => Array.isArray(f) && f.length >= 3)
        .map(([icon, t, d], k) => ({ icon: String(icon), t: String(t), d: String(d), delay: (k % 3) * 70 }));
}

/** A live-site link is only ever shown for real client projects that have a URL. */
export const hasLiveSite = (p: Project) => !p.concept && !!p.url;
