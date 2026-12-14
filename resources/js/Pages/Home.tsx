import Blog from '@/Components/Home/Blog';
import Clients from '@/Components/Home/Clients';
import ContactSection from '@/Components/Home/ContactSection';
import Expertise from '@/Components/Home/Expertise';
import HelpBand from '@/Components/Home/HelpBand';
import Hero from '@/Components/Home/Hero';
import HowIBuild from '@/Components/Home/HowIBuild';
import Plugins from '@/Components/Home/Plugins';
import Portfolio from '@/Components/Home/Portfolio';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { Article, Product, Project, SeoProps, Service } from '@/types/site';

type Props = {
    services: Service[];
    projects: Project[];
    products: Product[];
    articles: Article[];
    seo: SeoProps;
};

// Section order follows the design prototype (design-reference/Mostafij Emon Portfolio v3.dc.html).
export default function Home({ services, projects, products, articles, seo }: Props) {
    return (
        <SiteLayout active="home" hideCta>
            <Seo seo={seo} />
            <Hero />
            <Clients />
            <Expertise services={services} />
            <HelpBand />
            <Portfolio projects={projects} />
            <Plugins products={products} />
            <HowIBuild />
            <Blog articles={articles} />
            <ContactSection />
        </SiteLayout>
    );
}
