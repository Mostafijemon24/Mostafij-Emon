import { Ic } from '@/Components/Site/Ic';
import { useSite } from '@/lib/site';
import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type Form = { service: string; budget: string; timeline: string; name: string; email: string; message: string };
type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;

// The home form's choices, with the service value the enquiry endpoint accepts for each. Where the
// home label has no exact server-side equivalent, the visitor's own choice is kept in the message.
const SERVICE_CHOICES: { label: string; icon: string; value: string }[] = [
    { label: 'Website', icon: 'monitor-smartphone', value: 'Website' },
    { label: 'WordPress plugin', icon: 'plug', value: 'WordPress plugin' },
    { label: 'AI tool', icon: 'sparkles', value: 'AI tool' },
    { label: 'SaaS product', icon: 'boxes', value: 'SaaS product' },
    { label: 'SEO & GBP', icon: 'search-check', value: 'SEO & GBP' },
    { label: 'Not sure yet', icon: 'message-circle', value: 'Not sure yet' },
];
const BUDGETS = ['Under $1k', '$1k – $5k', '$5k – $15k', '$15k+'];
const TIMELINES = ['ASAP', '1–3 months', '3–6 months', 'Flexible'];
const STEP_TITLES = ['What do you need?', 'Budget & timing', 'About you'];

const blank = (): Form => ({ service: '', budget: '', timeline: '', name: '', email: '', message: '' });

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

function EnquiryForm() {
    const [step, setStep] = useState(0);
    const [form, setForm] = useState<Form>(blank());
    const [honeypot, setHoneypot] = useState('');
    const [errors, setErrors] = useState<FieldErrors>({});
    const [stepError, setStepError] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const pick = (key: 'service' | 'budget' | 'timeline') => (value: string) => {
        setForm((f) => ({ ...f, [key]: value }));
        setStepError('');
    };
    const setField = (key: 'name' | 'email' | 'message') => (value: string) => {
        setForm((f) => ({ ...f, [key]: value }));
        setErrors((e) => ({ ...e, [key]: '' }));
    };

    const next = () => {
        if (sending) return;
        if (step === 0) {
            if (!form.service) return setStepError('Please choose a service to continue.');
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

        const service = SERVICE_CHOICES.find((c) => c.label === form.service)?.value ?? 'Not sure yet';
        const message =
            service === form.service ? form.message : `Service selected: ${form.service}\n\n${form.message}`;

        setStepError('');
        router.post(
            '/contact',
            { ...form, service, message, website: '', fax_number: honeypot },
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
            <div className="flex flex-1 animate-rise-slow flex-col items-start justify-center gap-3.5" role="status">
                <span className="grid h-[60px] w-[60px] place-items-center rounded-full bg-teal">
                    <Ic name="check" size={26} invert />
                </span>
                <h3 className="m-0 font-display text-[26px] font-semibold text-navy">Thank you, {form.name}.</h3>
                <p className="m-0 max-w-[380px] text-[15px] leading-[1.7] text-body">
                    Your {form.service} inquiry has been received. I'll reply to {form.email} within two business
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
                    className="h-11 rounded-full border border-navy/20 bg-transparent px-5 text-[13px] tracking-[0.06em] text-navy"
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
                <div className="flex gap-1.5" aria-hidden="true">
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
                    className="grid animate-rise grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5"
                >
                    {SERVICE_CHOICES.map((c) => {
                        const on = form.service === c.label;
                        return (
                            <button
                                key={c.label}
                                type="button"
                                aria-pressed={on}
                                onClick={() => pick('service')(c.label)}
                                className={`flex items-center gap-2.5 rounded-card border-[1.5px] p-3.5 text-left text-sm text-navy transition-all duration-200 ${
                                    on ? 'border-teal bg-teal/[0.06]' : 'border-navy/[0.12] bg-transparent'
                                }`}
                            >
                                <Ic name={c.icon} size={18} className="shrink-0" />
                                {c.label}
                            </button>
                        );
                    })}
                </div>
            )}

            {step === 1 && (
                <div className="flex animate-rise flex-col gap-5">
                    <Chips label="Budget" options={BUDGETS} value={form.budget} onPick={pick('budget')} />
                    <Chips label="Timeline" options={TIMELINES} value={form.timeline} onPick={pick('timeline')} />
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
                    {sending ? 'SENDING…' : step === 2 ? 'SEND INQUIRY' : 'CONTINUE →'}
                </button>
            </div>
        </form>
    );
}

function DhakaClock() {
    const ref = useRef<HTMLSpanElement>(null);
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
    return <span ref={ref}>--:--</span>;
}

const rowClass = 'flex items-center gap-3.5 text-base text-navy';
const bubbleClass =
    'grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_6px_16px_-8px_rgba(13,21,44,0.2)]';

export default function ContactSection() {
    const SITE = useSite();

    return (
        <section id="contact" aria-labelledby="h-contact" className="px-6 py-[clamp(72px,8vw,110px)]">
            <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-start gap-[clamp(32px,5vw,72px)]">
                <div className="flex flex-col gap-5">
                    <h2
                        id="h-contact"
                        data-reveal="1"
                        className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25] text-navy"
                    >
                        Have a Project in Mind?
                        <br />
                        Let's Build It Together.
                    </h2>
                    <p data-reveal="1" className="m-0 max-w-[480px] text-[15px] leading-[1.8] text-ink">
                        Tell me about your business and what you need — a new website, SEO, a custom plugin or
                        something else. I usually reply within two business days.
                    </p>
                    <div data-reveal="1" className="mt-2 flex flex-col gap-3.5">
                        <a href={`mailto:${SITE.email}`} className={`${rowClass} hover:text-navy`}>
                            <span className={bubbleClass}>
                                <Ic name="mail" size={17} />
                            </span>
                            {SITE.email}
                        </a>
                        <a href={`tel:${SITE.phoneE164}`} className={`${rowClass} hover:text-navy`}>
                            <span className={bubbleClass}>
                                <Ic name="phone" size={17} />
                            </span>
                            {SITE.phoneDisplay}
                        </a>
                        <span className={rowClass}>
                            <span className={bubbleClass}>
                                <Ic name="clock" size={17} />
                            </span>
                            <span>
                                Dhaka time · <DhakaClock />
                            </span>
                        </span>
                    </div>
                </div>
                <div className="relative flex min-h-[440px] flex-col gap-5 rounded-card bg-white p-[clamp(22px,3vw,36px)] shadow-card">
                    <EnquiryForm />
                </div>
            </div>
        </section>
    );
}
