// Home-page copy and constants, ported verbatim from the prototype
// (design-reference/Mostafij Emon Portfolio v3.dc.html). Records come from the CMS props; where
// the home page words something differently from the detail pages, the home wording is kept here
// keyed by slug, and the CMS text is the fallback for records added later.
import { Article, Product, Service } from '@/types/site';

/** Home service-card descriptions, by service slug. */
const SERVICE_COPY: Record<string, string> = {
    'website-design':
        'Mobile-friendly and SEO-optimized websites tailored to your brand, helping you stand out and attract more customers.',
    seo: 'Improve search rankings with expert on-page, off-page, and technical SEO strategies to grow your online visibility.',
    'google-business-profile':
        'Create and optimize your GMB profile for better local search results, citations, and customer reviews.',
    'social-media-marketing':
        'Increase brand awareness and engage customers with creative campaigns on top social media platforms.',
    'website-maintenance':
        'Keep your website secure, updated, and error-free with regular maintenance and monitoring services.',
    'digital-marketing':
        'Drive business growth with targeted email campaigns, PPC ads, and comprehensive digital marketing solutions.',
    'graphic-design':
        'Unique and professional designs to represent your business with impactful logos and marketing visuals.',
    ecommerce: 'Launch and manage a seamless online store with secure payment systems and user-friendly designs.',
};

export const serviceText = (s: Service): string => SERVICE_COPY[s.slug] ?? s.short;

export const WORK_CATS = ['All', 'Healthcare', 'Business', 'Beauty & Retail', 'Concepts'];

type PluginCopy = { tag: string; desc: string; features: string[]; photoAlt: string };

const PLUGIN_COPY: Record<string, PluginCopy> = {
    'fusionwrite-ai': {
        tag: 'AI writing inside the WordPress editor',
        desc: 'AI-assisted writing in the WordPress dashboard — draft, rewrite and expand posts without leaving the editor.',
        features: ['Draft & rewrite with AI', 'Works in the editor', 'Tone & length control'],
        photoAlt: 'Writer drafting content on a laptop',
    },
    'mass-meta-creator-ai': {
        tag: 'Bulk SEO titles and meta descriptions',
        desc: 'Generate SEO titles and meta descriptions in bulk across posts and pages, then review before publishing.',
        features: ['Bulk generation', 'Posts and pages', 'Review before publish'],
        photoAlt: 'Laptop and notes for SEO work',
    },
    'nexcode-shield': {
        tag: 'Security hardening for WordPress',
        desc: 'Lightweight security hardening for WordPress sites — tighten access and reduce the attack surface.',
        features: ['Access protection', 'Hardening settings', 'Lightweight'],
        photoAlt: 'Padlock on a laptop keyboard representing website security',
    },
    'nexus-lead-suite': {
        tag: 'Capture and follow up on leads',
        desc: 'Capture leads from your site and keep them organized for follow-up — all inside WordPress.',
        features: ['Lead capture', 'Lead list in WP admin', 'Follow-up workflow'],
        photoAlt: 'Business team reviewing leads together',
    },
};

export type HomePlugin = PluginCopy & { slug: string; name: string; icon: string; photo: string; url: string };

export const homePlugin = (p: Product): HomePlugin => {
    const copy = PLUGIN_COPY[p.slug];
    return {
        slug: p.slug,
        name: p.name,
        icon: p.icon,
        // The home page uses the 1000px crop of the same photograph.
        photo: p.photo.replace('w=1400', 'w=1000'),
        url: 'https://wordpress.org/plugins/search/' + encodeURIComponent(p.name) + '/',
        tag: copy?.tag ?? p.tag,
        desc: copy?.desc ?? p.desc,
        features: copy?.features ?? p.features.map((f) => f[1]),
        photoAlt: copy?.photoAlt ?? `${p.name} — ${p.tag}`,
    };
};

export type Layer = { t: string; icon: string; items: string[]; file: string; d: string; points: string[]; code: string };

export const LAYERS: Layer[] = [
    {
        t: 'Interface',
        icon: 'layout-template',
        items: ['WordPress', 'Elementor', 'Divi', 'React'],
        file: 'widgets/register.php',
        d: 'Fast, accessible front ends — from Elementor client sites to React interfaces.',
        points: [
            'Custom widgets so clients can edit safely',
            'Mobile-first layouts with Core Web Vitals in mind',
            'Schema and on-page SEO built into templates',
        ],
        code: "add_action('elementor/widgets/register', function ($widgets) {\n    require_once __DIR__ . '/widgets/class-hero.php';\n    $widgets->register(new \\Nexcode\\Widgets\\Hero());\n});",
    },
    {
        t: 'Logic',
        icon: 'plug',
        items: ['PHP', 'Custom plugins', 'REST API', 'Laravel'],
        file: 'includes/class-rest.php',
        d: 'Plugin architecture and APIs that keep business logic out of themes.',
        points: [
            'Namespaced, hook-driven plugin structure',
            'Custom REST endpoints with permission checks',
            'Laravel services for SaaS back ends',
        ],
        code: "register_rest_route('nexus/v1', '/leads', [\n    'methods'             => 'POST',\n    'callback'            => [$this, 'store_lead'],\n    'permission_callback' => fn () => current_user_can('edit_posts'),\n]);",
    },
    {
        t: 'Intelligence',
        icon: 'brain-circuit',
        items: ['AI APIs', 'Prompt pipelines', 'Human review'],
        file: 'includes/class-ai.php',
        d: 'AI features that do one job well — with a person approving the result.',
        points: [
            'Server-side API calls, keys never in the browser',
            'Structured prompts with predictable output',
            'Review step before anything is published',
        ],
        code: "$response = wp_remote_post($endpoint, [\n    'headers' => ['Authorization' => 'Bearer ' . $key],\n    'body'    => wp_json_encode(['input' => $prompt]),\n    'timeout' => 30,\n]);",
    },
    {
        t: 'Search & Data',
        icon: 'database',
        items: ['MySQL', 'Schema.org', 'Search Console', 'Schedulers'],
        file: 'app/Jobs/SyncPlugins.php',
        d: 'Clean data, structured markup and scheduled jobs that keep everything current.',
        points: [
            'Prepared queries and sanitized input',
            'Structured data for rich results',
            'Scheduled imports from GitHub & WordPress.org',
        ],
        code: 'Schedule::job(new SyncWordPressPlugins)\n    ->hourly()\n    ->withoutOverlapping()\n    ->onFailure(fn () => Notification::send($admin, new SyncFailed));',
    },
];

export type HomePost = { slug: string; t: string; meta: string; d: string; img: string };

// The three articles the home page features, in order, with the home page's shorter wording.
const BLOG_COPY: { slug: string; t: string; meta: string; d: string }[] = [
    {
        slug: 'affordable-web-design-bangladesh-usa',
        t: 'Affordable Web Design in Bangladesh & USA',
        meta: 'Web design · Business',
        d: 'How affordable, quality web design helps small businesses compete online.',
    },
    {
        slug: 'digital-marketing-for-local-business',
        t: 'Boost Your Business with Digital Marketing',
        meta: 'Digital marketing',
        d: 'Practical digital marketing steps that bring in real customers.',
    },
    {
        slug: 'what-complete-seo-strategy-includes',
        t: 'Expert SEO Services for Better Rankings',
        meta: 'SEO',
        d: 'What a complete SEO strategy covers — and why it matters for local businesses.',
    },
];

export function homePosts(articles: Article[]): HomePost[] {
    const bySlug = new Map(articles.map((a) => [a.slug, a]));
    const featured = BLOG_COPY.flatMap((c) => {
        const a = bySlug.get(c.slug);
        return a ? [{ ...c, img: a.img }] : [];
    });
    // If a featured article was unpublished, top the row up with other published articles.
    const rest = articles
        .filter((a) => !BLOG_COPY.some((c) => c.slug === a.slug))
        .map((a) => ({ slug: a.slug, t: a.t, meta: a.cat, d: a.ex, img: a.img }));
    return [...featured, ...rest].slice(0, 3);
}

/** Smooth-scrolls to a section on this page, clearing the sticky header (as the prototype did). */
export function scrollToId(id: string): void {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 76, behavior: reduce ? 'auto' : 'smooth' });
}
