import { Config } from 'ziggy-js';
import { NavItem, SiteSettings } from './site';

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: 'owner' | 'editor' | 'viewer';
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    site: SiteSettings;
    nav: NavItem[];
    adminBadges?: { pages: number; content: number; media: number; inquiries: number } | null;
    flash: { success: string | null; error: string | null };
    ziggy: Config & { location: string };
};
