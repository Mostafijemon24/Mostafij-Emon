// Shapes of the public content, identical to the records in the design prototype's site-data.js.

export type Service = {
    slug: string;
    t: string; // title
    icon: string; // lucide name
    img: string; // illustration, /images/illustrations/*.webp
    photo: string;
    short: string;
    body: string[];
    problems: string[];
    deliver: string[];
    tech: string[];
};

export type Project = {
    slug: string;
    url: string;
    domain: string;
    n: string; // name
    ind: string; // industry
    cat: string; // Healthcare | Business | Beauty & Retail | Concepts
    loc: string;
    img: string; // transparent laptop mockup, /images/projects/*.png
    shot: string; // full screenshot, /images/work/screen-XX.png
    idx: number;
    type: string;
    icon: string;
    photo: string;
    concept: boolean;
    summary: string;
    challenge: string;
    approach: string;
    feats: [string, string, string][]; // [icon, title, text]
    stack: string[];
    featured: boolean;
};

export type Product = {
    slug: string;
    name: string;
    icon: string;
    cat: string;
    tag: string;
    photo: string;
    desc: string;
    long: string[];
    features: [string, string, string][]; // [icon, title, text]
    steps: string[];
};

// ['p', text] | ['h2', text] | ['ul', string[]] | ['tip', text] | ['faq', ...]
export type ArticleBlock = [string, ...unknown[]];

export type Article = {
    slug: string;
    t: string;
    cat: string;
    img: string;
    date: string;
    updated: string;
    ex: string; // excerpt
    blocks: ArticleBlock[];
};

export type SeoProps = {
    title: string;
    description: string;
    canonical: string;
    robots: string;
    ogTitle: string;
    ogImage: string | null;
    ogType: string;
    twitterCard: string;
    origin: string;
    schema: Record<string, unknown>;
};

export type SiteSettings = {
    name: string;
    role: string;
    tagline: string;
    email: string;
    phone: string;
    location: string;
    since: string;
    whatsapp: string;
    github: string;
    wordpress_org: string;
    linkedin: string;
    accepting_projects: boolean;
    cv_url?: string;
};

export type NavItem = { key: string; label: string; href: string };
