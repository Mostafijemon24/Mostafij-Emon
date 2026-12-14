import SiteFooter from '@/Components/Site/SiteFooter';
import SiteHeader from '@/Components/Site/SiteHeader';
import { startSiteFx } from '@/lib/siteFx';
import { NavKey } from '@/lib/site';
import { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useEffect } from 'react';

export default function SiteLayout({ active, hideCta = false, children }: PropsWithChildren<{ active: NavKey; hideCta?: boolean }>) {
    const { props, url } = usePage<PageProps>();
    const user = props.auth.user as PageProps['auth']['user'] | null;
    const currentPath = url.split(/[?#]/)[0];

    useEffect(() => startSiteFx(), []);

    return (
        <div className="min-h-screen overflow-x-clip bg-white text-navy">
            {/* Like the WordPress admin bar: only ever rendered for a logged-in admin. */}
            {user && (
                <div className="flex h-8 items-center justify-between gap-4 bg-sand px-6 text-[12.5px] text-body">
                    <span className="flex items-center gap-4">
                        <a href={route('dashboard')} className="font-medium text-navy hover:text-teal">
                            Studio
                        </a>
                        <a href={`/admin/edit?path=${encodeURIComponent(currentPath)}`} className="text-body hover:text-teal">
                            Edit this page
                        </a>
                    </span>
                    <Link href={route('logout')} method="post" as="button" className="text-body hover:text-teal">
                        Log out
                    </Link>
                </div>
            )}
            <div className="sticky -top-[35px] z-50">
                <SiteHeader active={active} />
            </div>
            <main>{children}</main>
            <div className="pt-[clamp(56px,7vw,96px)]">
                <SiteFooter hideCta={hideCta} />
            </div>
        </div>
    );
}
