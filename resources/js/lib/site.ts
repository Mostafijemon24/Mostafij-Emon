// Fallback identity and navigation. The live values come from the dashboard (Settings and
// Navigation) through the shared `site` and `nav` props — use useSite() / useNav() in components.
import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';

export const SITE = {
    name: 'Mostafij Emon',
    email: 'hello@mostafijemon.com',
    phoneDisplay: '+880 1754 574545',
    phoneE164: '+8801754574545',
    whatsapp: 'https://wa.me/8801754574545',
    github: 'https://github.com/Mostafijemon24',
    wordpressOrg: 'https://profiles.wordpress.org/mostafijemon/',
    linkedin: 'https://www.linkedin.com/in/mostafijemon/',
} as const;

export type NavKey =
    | 'home'
    | 'about'
    | 'services'
    | 'work'
    | 'products'
    | 'engineering'
    | 'insights'
    | 'contact'
    | 'none';

export const NAV: { key: NavKey; label: string; href: string }[] = [
    { key: 'home', label: 'Home', href: '/' },
    { key: 'about', label: 'About', href: '/about' },
    { key: 'services', label: 'Services', href: '/services' },
    { key: 'work', label: 'Work', href: '/work' },
    { key: 'products', label: 'Products', href: '/products' },
    { key: 'engineering', label: 'Engineering', href: '/engineering' },
    { key: 'insights', label: 'Insights', href: '/insights' },
    { key: 'contact', label: 'Contact', href: '/contact' },
];

export const SERVICES: { slug: string; title: string; img: string }[] = [
    { slug: 'website-design', title: 'Custom Website Design', img: 'web' },
    { slug: 'seo', title: 'Search Engine Optimization (SEO)', img: 'seo' },
    { slug: 'google-business-profile', title: 'GMB Setup & Optimization', img: 'gmb' },
    { slug: 'social-media-marketing', title: 'Social Media Marketing', img: 'social' },
    { slug: 'website-maintenance', title: 'Website Maintenance', img: 'care' },
    { slug: 'digital-marketing', title: 'Digital Marketing', img: 'ads' },
    { slug: 'graphic-design', title: 'Graphic Design & Logo Creation', img: 'brand' },
    { slug: 'ecommerce', title: 'E-commerce Solutions', img: 'shop' },
];

export const PLUGINS: { slug: string; name: string }[] = [
    { slug: 'fusionwrite-ai', name: 'FusionWrite AI' },
    { slug: 'mass-meta-creator-ai', name: 'Mass Meta Creator AI' },
    { slug: 'nexcode-shield', name: 'Nexcode Shield' },
    { slug: 'nexus-lead-suite', name: 'Nexus Lead Suite' },
];

export function useSite() {
    const s = usePage<PageProps>().props.site ?? ({} as PageProps['site']);
    const phone = s.phone || SITE.phoneDisplay;
    return {
        name: s.name || SITE.name,
        role: s.role || '',
        tagline: s.tagline || '',
        location: s.location || '',
        since: s.since || '',
        acceptingProjects: s.accepting_projects ?? true,
        email: s.email || SITE.email,
        phoneDisplay: phone,
        phoneE164: phone.replace(/[^+\d]/g, ''),
        whatsapp: s.whatsapp || SITE.whatsapp,
        github: s.github || SITE.github,
        wordpressOrg: s.wordpress_org || SITE.wordpressOrg,
        linkedin: s.linkedin || SITE.linkedin,
        cvUrl: s.cv_url || '',
    };
}

export function useNav() {
    const nav = usePage<PageProps>().props.nav;
    return nav?.length ? nav : NAV;
}
