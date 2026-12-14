import SiteLayout from '@/Layouts/SiteLayout';
import Seo from '@/Components/Site/Seo';
import { faqNode, withNodes } from '@/lib/seo';
import { useSite } from '@/lib/site';
import { SeoProps } from '@/types/site';
import { router } from '@inertiajs/react';
import {
    Check,
    ChevronRight,
    FileText,
    Github,
    Lock,
    LucideIcon,
    MapPin,
    MessageCircle,
    MessagesSquare,
    MonitorSmartphone,
    Plug,
    Plus,
    SearchCheck,
    ShoppingBag,
    Sparkles,
    Wrench,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type Props = {
    options: { services: string[]; budgets: string[]; timelines: string[] };
    preselectedService: string | null;
    seo: SeoProps;
};

type Form = {
    service: string;
    budget: string;
    timeline: string;
    name: string;
    email: string;
    website: string;
    message: string;
};
type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;

const SERVICE_ICONS: Record<string, LucideIcon> = {
    Website: MonitorSmartphone,
    SEO: SearchCheck,
    'Google Business Profile': MapPin,
    'WordPress plugin': Plug,
    'AI tool': Sparkles,
    Maintenance: Wrench,
    'E-commerce': ShoppingBag,
    'Not sure yet': MessageCircle,
};

// Owner icon set (public/images/icons) where one exists, Lucide otherwise.
const methods = (SITE: ReturnType<typeof useSite>): { icon: string | LucideIcon; k: string; v: string; href: string }[] => [
    { icon: 'mail', k: 'Email', v: SITE.email, href: `mailto:${SITE.email}` },
    { icon: 'phone', k: 'Phone / WhatsApp', v: SITE.phoneDisplay, href: `tel:${SITE.phoneE164}` },
    { icon: 'globe', k: 'WordPress.org', v: 'Plugin profile', href: SITE.wordpressOrg },
    { icon: Github, k: 'GitHub', v: 'Code & repositories', href: SITE.github },
];

const NEXT_STEPS = [
    { icon: 'mail', t: 'I reply within two business days', d: 'With a few questions or a time for a short call.' },
    { icon: 'chat', t: 'Discovery call', d: 'Around 30 minutes to understand your goals and current site.' },
    { icon: 'doc', t: 'Written proposal', d: 'Scope, timeline and a fixed quote — no obligation.' },
    { icon: 'rocket', t: 'Kick-off', d: 'Once approved, we agree on a schedule and start.' },
];

const FAQS = [
    {
        q: 'What should I include in my message?',
        a: 'Your business, what you need, any deadlines, and links to your current website or examples you like. Rough is fine.',
    },
    { q: 'Do you sign NDAs?', a: 'Yes, if your project requires it.' },
    {
        q: 'Which time zones do you work with?',
        a: 'I am based in Bangladesh (GMT+6) and regularly work with clients in US time zones, scheduling calls in overlapping hours.',
    },
    {
        q: 'How do payments work?',
        a: 'Usually a deposit to start and the balance at milestones or launch. Details are in each proposal.',
    },
    {
        q: 'Can you help with an urgent issue?',
        a: 'For hacked or broken sites, mention “urgent” and I will prioritize a reply when possible.',
    },
];

const STEP_TITLES = ['What do you need?', 'Budget & timing', 'About you'];

const blank = (service = ''): Form => ({
    service,
    budget: '',
    timeline: '',
    name: '',
    email: '',
    website: '',
    message: '',
});

const fieldClass = (error?: string) =>
    `rounded-card border bg-field px-3.5 text-[15px] text-navy outline-none placeholder:text-muted/70 focus:ring-0 ${
        error ? 'border-danger focus:border-danger' : 'border-navy/[0.14] focus:border-teal'
    }`;

function Chips({
    label,
    options,
    value,
    onPick,
}: {
    label: string;
    options: string[];
    value: string;
    onPick: (v: string) => void;
}) {
    return (
        <div role="group" aria-label={label} className="flex flex-col gap-2.5">
            <span className="text-[13px] text-muted">{label}</span>
            <div className="flex flex-wrap gap-2">
                {options.map((o) => {
                    const on = value === o;
                    return (
                        <button
                            key={o}
                            type="button"
                            aria-pressed={on}
                            onClick={() => onPick(o)}
                            className={`h-[42px] rounded-full border px-4 text-[13.5px] ${
                                on ? 'border-navy bg-navy text-white' : 'border-navy/[0.18] bg-transparent text-navy'
                            }`}
                        >
                            {o}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function EnquiryForm({ options, preselectedService }: Pick<Props, 'options' | 'preselectedService'>) {
    const [step, setStep] = useState(preselectedService ? 1 : 0);
    const [form, setForm] = useState<Form>(blank(preselectedService ?? ''));
    const [honeypot, setHoneypot] = useState('');
    const [errors, setErrors] = useState<FieldErrors>({});
    const [stepError, setStepError] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const pick = (key: 'service' | 'budget' | 'timeline') => (value: string) => {
        setForm((f) => ({ ...f, [key]: value }));
        setStepError('');
    };
    const setField = (key: 'name' | 'email' | 'website' | 'message') => (value: string) => {
        setForm((f) => ({ ...f, [key]: value }));
        setErrors((e) => ({ ...e, [key]: '' }));
    };

    const next = () => {
        if (sending) return;
        if (step === 0) {
            if (!form.service) return setStepError('Please choose what you need to continue.');
            setStepError('');
            return setStep(1);
        }
        if (step === 1) {
            if (!form.budget || !form.timeline) return setStepError('Please choose a budget and a timeline.');
            setStepError('');
            return setStep(2);
        }
        const e: FieldErrors = {};
        if (!form.name.trim()) e.name = 'Please enter your name.';
        if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email.';
        if (form.message.trim().length < 20) e.message = 'A sentence or two (20+ characters) helps.';
        setErrors(e);
        if (Object.keys(e).length) return;

        setStepError('');
        router.post(
            '/contact',
            { ...form, fax_number: honeypot },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setSending(true),
                onFinish: () => setSending(false),
                onSuccess: () => setSent(true),
                onError: (errs) => {
                    setErrors({ name: errs.name, email: errs.email, message: errs.message });
                    setStepError(
                        errs.form ?? errs.service ?? errs.budget ?? errs.timeline ?? errs.website ??
                            (errs.name || errs.email || errs.message ? '' : 'Something went wrong. Please try again.'),
                    );
                },
            },
        );
    };

    if (sent) {
        return (
            <div className="flex flex-1 animate-rise-slow flex-col justify-center gap-3.5" role="status">
                <span className="grid h-[60px] w-[60px] place-items-center rounded-full bg-teal">
                    <Check size={26} color="#fff" aria-hidden />
                </span>
                <h2 className="m-0 font-display text-[26px] font-semibold">Thank you, {form.name}.</h2>
                <p className="m-0 text-[15px] leading-[1.7] text-body">
                    Your {form.service} enquiry has been received. I'll reply to {form.email} within two business
                    days.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setSent(false);
                        setStep(0);
                        setForm(blank());
                        setErrors({});
                    }}
                    className="h-11 self-start rounded-full border border-navy/20 bg-transparent px-5 text-[13px] tracking-[0.06em] text-navy"
                >
                    SEND ANOTHER
                </button>
            </div>
        );
    }

    return (
        <form
            noValidate
            onSubmit={(e) => {
                e.preventDefault();
                next();
            }}
            className="flex flex-1 flex-col gap-5"
        >
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-body">
                    Step {step + 1} of 3 · <span className="font-medium text-navy">{STEP_TITLES[step]}</span>
                </span>
                <div className="flex gap-1.5" aria-hidden>
                    {[0, 1, 2].map((i) => (
                        <span
                            key={i}
                            className={`h-[5px] rounded-full transition-all duration-300 ${i === step ? 'w-[26px]' : 'w-2.5'} ${
                                i <= step ? 'bg-teal' : 'bg-navy/[0.15]'
                            }`}
                        />
                    ))}
                </div>
            </div>

            {step === 0 && (
                <div
                    role="group"
                    aria-label="What do you need?"
                    className="grid animate-rise grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-2.5"
                >
                    {options.services.map((label) => {
                        const Icon = SERVICE_ICONS[label] ?? MessageCircle;
                        const on = form.service === label;
                        return (
                            <button
                                key={label}
                                type="button"
                                aria-pressed={on}
                                onClick={() => pick('service')(label)}
                                className={`flex items-center gap-2.5 rounded-card border-[1.5px] p-3.5 text-left text-sm text-navy transition-all duration-200 ${
                                    on ? 'border-teal bg-teal/[0.06]' : 'border-navy/[0.12] bg-transparent'
                                }`}
                            >
                                <Icon size={18} color="#000" className="shrink-0" aria-hidden />
                                {label}
                            </button>
                        );
                    })}
                </div>
            )}

            {step === 1 && (
                <div className="flex animate-rise flex-col gap-5">
                    <Chips label="Budget" options={options.budgets} value={form.budget} onPick={pick('budget')} />
                    <Chips label="Timeline" options={options.timelines} value={form.timeline} onPick={pick('timeline')} />
                </div>
            )}

            {step === 2 && (
                <div className="flex animate-rise flex-col gap-3">
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] gap-3">
                        <label className="flex flex-col gap-1.5 text-[13px] text-muted">
                            Name
                            <input
                                value={form.name}
                                onChange={(e) => setField('name')(e.target.value)}
                                name="name"
                                autoComplete="name"
                                placeholder="Your name"
                                aria-invalid={!!errors.name}
                                className={`h-12 ${fieldClass(errors.name)}`}
                            />
                            <span className="text-xs text-danger">{errors.name}</span>
                        </label>
                        <label className="flex flex-col gap-1.5 text-[13px] text-muted">
                            Email
                            <input
                                value={form.email}
                                onChange={(e) => setField('email')(e.target.value)}
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@company.com"
                                aria-invalid={!!errors.email}
                                className={`h-12 ${fieldClass(errors.email)}`}
                            />
                            <span className="text-xs text-danger">{errors.email}</span>
                        </label>
                    </div>
                    <label className="flex flex-col gap-1.5 text-[13px] text-muted">
                        Website (optional)
                        <input
                            value={form.website}
                            onChange={(e) => setField('website')(e.target.value)}
                            name="website"
                            autoComplete="url"
                            placeholder="https://"
                            className={`h-12 ${fieldClass()}`}
                        />
                    </label>
                    <label className="flex flex-col gap-1.5 text-[13px] text-muted">
                        About the project
                        <textarea
                            value={form.message}
                            onChange={(e) => setField('message')(e.target.value)}
                            name="message"
                            rows={4}
                            placeholder="What are you building, and what problem does it solve?"
                            aria-invalid={!!errors.message}
                            className={`resize-y py-3 leading-normal ${fieldClass(errors.message)}`}
                        />
                        <span className="text-xs text-danger">{errors.message}</span>
                    </label>
                    {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped server-side. */}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label>
                            Fax number
                            <input
                                value={honeypot}
                                onChange={(e) => setHoneypot(e.target.value)}
                                name="fax_number"
                                tabIndex={-1}
                                autoComplete="off"
                            />
                        </label>
                    </div>
                </div>
            )}

            <span role="alert" className="min-h-4 text-[12.5px] text-danger">
                {stepError}
            </span>

            <div className="mt-auto flex justify-between gap-2.5">
                <button
                    type="button"
                    onClick={() => {
                        setStep(Math.max(0, step - 1));
                        setStepError('');
                    }}
                    disabled={step === 0}
                    className={`h-12 rounded-full border border-navy/20 bg-transparent px-[22px] text-[13px] tracking-[0.06em] text-navy ${
                        step === 0 ? 'opacity-[0.35]' : ''
                    }`}
                >
                    BACK
                </button>
                <button
                    type="submit"
                    data-magnetic="1"
                    disabled={sending}
                    className="flex h-12 items-center gap-2.5 rounded-full border-0 bg-teal px-7 text-[13px] font-medium tracking-[0.06em] text-white transition-transform duration-[250ms] ease-in-out"
                >
                    {sending && (
                        <span className="h-[15px] w-[15px] animate-spin rounded-full border-2 border-white border-r-transparent [animation-duration:.7s]" />
                    )}
                    {sending ? 'SENDING…' : step === 2 ? 'SEND ENQUIRY' : 'CONTINUE →'}
                </button>
            </div>
        </form>
    );
}

function DhakaClock() {
    const ref = useRef<HTMLElement>(null);
    useEffect(() => {
        const tick = () => {
            if (ref.current)
                ref.current.textContent = new Date().toLocaleTimeString('en-GB', {
                    timeZone: 'Asia/Dhaka',
                    hour: '2-digit',
                    minute: '2-digit',
                });
        };
        tick();
        const timer = setInterval(tick, 15000);
        return () => clearInterval(timer);
    }, []);
    return (
        <strong ref={ref} className="font-medium text-navy">
            --:--
        </strong>
    );
}

function Icon({ icon, size }: { icon: string | LucideIcon; size: number }) {
    if (typeof icon === 'string')
        return <img src={`/images/icons/${icon}.png`} width={size} height={size} alt="" loading="lazy" />;
    const Lucide = icon;
    return <Lucide size={size} color="#000" aria-hidden />;
}

export default function Contact({ options, preselectedService, seo }: Props) {
    const [faq, setFaq] = useState(0);
    const SITE = useSite();
    const METHODS = methods(SITE);
    // FAQ answers are on the page, so they join the server-built JSON-LD graph.
    const withFaq = withNodes(seo, faqNode(FAQS));

    return (
        <SiteLayout active="contact">
            <Seo seo={withFaq} />

            <section className="px-6 pb-[clamp(56px,7vw,96px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <ChevronRight size={13} color="#000" aria-hidden />
                        <span className="text-navy" aria-current="page">
                            Contact
                        </span>
                    </nav>

                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-start gap-[clamp(32px,5vw,72px)]">
                        <div className="flex flex-col gap-5">
                            <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                                <MessagesSquare size={16} color="#000" aria-hidden />
                                Contact
                            </span>
                            <h1
                                data-reveal="1"
                                data-delay="80"
                                className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                            >
                                Let's Talk About Your Project
                            </h1>
                            <p data-reveal="1" data-delay="160" className="m-0 text-[15.5px] leading-[1.85] text-ink">
                                Whether you need a new website, better search visibility, a Google Business Profile
                                cleanup or a custom WordPress plugin, the quickest way to start is the short form on
                                this page. Tell me what you need, your rough budget and timeline, and I will reply
                                within two business days with next steps.
                            </p>

                            <div className="mt-1.5 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
                                {METHODS.map((m, n) => (
                                    <a
                                        key={m.k}
                                        href={m.href}
                                        {...(m.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}
                                        data-reveal="1"
                                        data-delay={n * 60}
                                        className="flex gap-3.5 rounded-card bg-white p-[18px] text-navy shadow-card-soft transition-transform duration-300 hover:-translate-y-1 hover:text-navy"
                                    >
                                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mint-soft">
                                            <Icon icon={m.icon} size={19} />
                                        </span>
                                        <span className="flex min-w-0 flex-col gap-0.5">
                                            <span className="text-[12.5px] text-muted">{m.k}</span>
                                            {/* The email stays on one line (owner request). */}
                                            <span className={`whitespace-nowrap ${m.v.length > 20 ? 'text-[13.5px]' : 'text-[14.5px]'}`}>
                                                {m.v}
                                            </span>
                                        </span>
                                    </a>
                                ))}
                            </div>

                            <div
                                data-reveal="1"
                                className="flex items-center gap-3 rounded-card border border-navy/10 px-[18px] py-4"
                            >
                                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-mint shadow-[0_0_0_5px_rgba(60,194,154,0.18)]" />
                                <span className="text-sm text-body">
                                    {SITE.acceptingProjects ? 'Currently accepting new projects' : 'Currently booked — enquiries welcome'} · Dhaka time <DhakaClock />
                                </span>
                            </div>
                        </div>

                        <div
                            data-reveal="1"
                            data-delay="200"
                            className="relative flex min-h-[500px] flex-col gap-5 rounded-card bg-white p-[clamp(22px,3vw,36px)] shadow-card"
                        >
                            <EnquiryForm options={options} preselectedService={preselectedService} />
                        </div>
                    </div>
                </div>
            </section>

            <section
                aria-labelledby="h-next"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                    <div data-reveal="1" className="aspect-[4/3] overflow-hidden rounded-card">
                        <img
                            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1000&q=75&auto=format&fit=crop"
                            alt="Video call on a laptop"
                            width={1000}
                            height={750}
                            loading="lazy"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="flex flex-col gap-[18px]">
                        <h2
                            id="h-next"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(26px,2.8vw,34px)] font-semibold"
                        >
                            What Happens After You Get in Touch
                        </h2>
                        {NEXT_STEPS.map((s, k) => (
                            <div key={s.t} data-reveal="1" data-delay={k * 70} className="flex gap-4">
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[1.5px] border-teal">
                                    <Icon icon={s.icon} size={18} />
                                </span>
                                <span className="flex flex-col gap-1">
                                    <span className="font-display text-[17px] font-semibold">{s.t}</span>
                                    <span className="text-[14.5px] leading-[1.7] text-body">{s.d}</span>
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section aria-labelledby="h-cfaq" className="px-6 py-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[880px] flex-col gap-8">
                    <h2
                        id="h-cfaq"
                        data-reveal="1"
                        className="m-0 text-center font-display text-[clamp(28px,3vw,38px)] font-semibold"
                    >
                        Before You Write
                    </h2>
                    <div className="flex flex-col border-t border-navy/10">
                        {FAQS.map((f, i) => {
                            const open = faq === i;
                            return (
                                <div key={f.q} className="border-b border-navy/10">
                                    <h3 className="m-0">
                                        <button
                                            type="button"
                                            onClick={() => setFaq(open ? -1 : i)}
                                            aria-expanded={open}
                                            aria-controls={`faq-${i}`}
                                            className="flex w-full items-center justify-between gap-4 border-0 bg-transparent py-5 text-left font-display text-[17px] font-semibold text-navy"
                                        >
                                            {f.q}
                                            <Plus
                                                size={18}
                                                color="#000"
                                                aria-hidden
                                                className={`shrink-0 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
                                            />
                                        </button>
                                    </h3>
                                    {/* Answers stay in the DOM when collapsed so crawlers and AI search can read them. */}
                                    <p
                                        id={`faq-${i}`}
                                        hidden={!open}
                                        className="m-0 animate-rise-fast pb-[22px] text-[15px] leading-[1.85] text-body"
                                    >
                                        {f.a}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="px-6">
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-5">
                    <div id="privacy" className="flex scroll-mt-[130px] flex-col gap-2 rounded-card border border-navy/10 p-6">
                        <h2 className="m-0 flex items-center gap-2 font-display text-lg font-semibold">
                            <Lock size={17} color="#000" aria-hidden />
                            Privacy
                        </h2>
                        <p className="m-0 text-sm leading-[1.75] text-ink">
                            Information sent through this form is used only to reply to your enquiry. It is not sold
                            or shared. Read the full <a href="/privacy-policy">privacy policy</a>.
                        </p>
                    </div>
                    <div id="terms" className="flex scroll-mt-[130px] flex-col gap-2 rounded-card border border-navy/10 p-6">
                        <h2 className="m-0 flex items-center gap-2 font-display text-lg font-semibold">
                            <FileText size={17} color="#000" aria-hidden />
                            Terms
                        </h2>
                        <p className="m-0 text-sm leading-[1.75] text-ink">
                            Every project is covered by a written proposal that sets scope, timeline and payment
                            terms. Read the full <a href="/terms">terms</a>.
                        </p>
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
