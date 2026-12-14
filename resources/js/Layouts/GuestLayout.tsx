import { Head } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

/** Login, password reset and verification screens, in the site's cream/navy/teal style. */
export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10 font-sans text-navy">
            <Head>
                <meta head-key="robots" name="robots" content="noindex, nofollow" />
            </Head>
            <a href="/" aria-label="Mostafij Emon — home" className="flex items-center gap-3 text-navy hover:text-navy">
                <img src="/images/brand/logo.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
                <span className="flex flex-col leading-[1.2]">
                    <span className="font-display text-lg font-semibold">Studio</span>
                    <span className="text-xs text-muted">Mostafij Emon · Content &amp; SEO</span>
                </span>
            </a>
            <div className="mt-7 w-full max-w-[420px] rounded-[14px] border border-navy/[0.07] bg-white p-7 shadow-card">{children}</div>
            <a href="/" className="mt-6 text-[13px] text-muted hover:text-navy">
                ← Back to the website
            </a>
        </div>
    );
}
