import { SeoProps } from '@/types/site';
import { Head } from '@inertiajs/react';

/** Renders the server-built `seo` prop: title, meta, canonical, Open Graph, Twitter and JSON-LD. */
export default function Seo({ seo }: { seo: SeoProps }) {
    return (
        <Head>
            <title>{seo.title}</title>
            <meta head-key="description" name="description" content={seo.description} />
            <meta head-key="robots" name="robots" content={seo.robots} />
            <link head-key="canonical" rel="canonical" href={seo.canonical} />
            <meta head-key="og:type" property="og:type" content={seo.ogType} />
            <meta head-key="og:title" property="og:title" content={seo.ogTitle} />
            <meta head-key="og:description" property="og:description" content={seo.description} />
            <meta head-key="og:url" property="og:url" content={seo.canonical} />
            {seo.ogImage && <meta head-key="og:image" property="og:image" content={seo.ogImage} />}
            <meta head-key="twitter:card" name="twitter:card" content={seo.twitterCard} />
            <meta head-key="twitter:title" name="twitter:title" content={seo.ogTitle} />
            <meta head-key="twitter:description" name="twitter:description" content={seo.description} />
            {seo.ogImage && <meta head-key="twitter:image" name="twitter:image" content={seo.ogImage} />}
            <script head-key="schema" type="application/ld+json">
                {JSON.stringify(seo.schema).replace(/</g, '\\u003c')}
            </script>
        </Head>
    );
}
