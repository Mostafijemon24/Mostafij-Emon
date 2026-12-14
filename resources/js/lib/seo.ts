import { SeoProps } from '@/types/site';

/** Adds JSON-LD nodes (e.g. an FAQPage for FAQs rendered on the page) to the server-built graph. */
export function withNodes(seo: SeoProps, ...nodes: Record<string, unknown>[]): SeoProps {
    const graph = (seo.schema['@graph'] as unknown[]) ?? [];
    return { ...seo, schema: { ...seo.schema, '@graph': [...graph, ...nodes] } };
}

/** FAQPage node from the question/answer pairs shown on the page. */
export function faqNode(pairs: { q: string; a: string }[]): Record<string, unknown> {
    return {
        '@type': 'FAQPage',
        mainEntity: pairs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
    };
}
