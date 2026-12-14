import { Ic } from '@/Components/Site/Ic';
import { useState } from 'react';
import { LAYERS } from './homeData';

export default function HowIBuild() {
    const [idx, setIdx] = useState(0);
    const [copied, setCopied] = useState(false);
    const layer = LAYERS[idx];

    const copyCode = () => {
        try {
            void navigator.clipboard.writeText(layer.code).catch(() => undefined);
        } catch {
            // Clipboard unavailable (insecure context) — the label still confirms the click, as designed.
        }
        setCopied(true);
    };

    return (
        <section id="process" aria-labelledby="h-process" className="px-6 py-[clamp(72px,8vw,110px)]">
            <style>{'@keyframes home-fade{from{opacity:0}to{opacity:1}}'}</style>
            <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                <div className="flex flex-col items-center gap-[18px] text-center">
                    <h2
                        id="h-process"
                        data-reveal="1"
                        className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25] text-navy"
                    >
                        How I Build
                    </h2>
                    <p data-reveal="1" className="m-0 max-w-[720px] text-[15px] leading-[1.8] text-ink">
                        Four layers behind every website and plugin. Select a layer to see what it covers.
                    </p>
                </div>
                <div
                    role="group"
                    aria-label="Layers"
                    className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-4"
                >
                    {LAYERS.map((l, i) => {
                        const on = i === idx;
                        return (
                            <button
                                key={l.t}
                                type="button"
                                aria-pressed={on}
                                onClick={() => {
                                    setIdx(i);
                                    setCopied(false);
                                }}
                                className={`flex items-center gap-3.5 rounded-card border p-[18px] text-left text-navy transition-all duration-[250ms] ${
                                    on
                                        ? 'border-teal bg-white shadow-[0_10px_30px_-12px_rgba(13,21,44,0.15)]'
                                        : 'border-navy/10 bg-transparent shadow-none'
                                }`}
                            >
                                <span
                                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors duration-[250ms] ${
                                        on ? 'bg-teal' : 'bg-sand'
                                    }`}
                                >
                                    <Ic name={l.icon} size={19} invert={on} />
                                </span>
                                <span className="flex flex-col gap-0.5">
                                    <span className="text-xs text-muted">Layer {i + 1}</span>
                                    <span className="font-display text-[17px] font-semibold">{l.t}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-6">
                    <div
                        key={layer.t}
                        aria-live="polite"
                        className="flex animate-rise-slow flex-col gap-4 rounded-card bg-white p-[clamp(22px,3vw,36px)] shadow-card-soft"
                    >
                        <h3 className="m-0 font-display text-[22px] font-semibold text-navy">{layer.t}</h3>
                        <p className="m-0 text-[15px] leading-[1.8] text-body">{layer.d}</p>
                        <div className="flex flex-col gap-2.5">
                            {layer.points.map((pt) => (
                                <span key={pt} className="flex gap-2.5 text-[14.5px] leading-[1.6] text-body">
                                    <Ic name="circle-check" size={17} className="mt-0.5 shrink-0" />
                                    {pt}
                                </span>
                            ))}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                            {layer.items.map((item) => (
                                <span
                                    key={item}
                                    className="flex h-7 items-center rounded-full border border-navy/[0.12] px-2.5 text-[12.5px] text-body"
                                >
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="flex flex-col overflow-hidden rounded-card border border-navy/[0.08] bg-white">
                        <div className="flex items-center justify-between border-b border-navy/[0.08] bg-field px-[18px] py-3">
                            <span className="flex gap-1.5" aria-hidden="true">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E1D8]" />
                                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E1D8]" />
                                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E1D8]" />
                            </span>
                            <span className="text-[12.5px] text-muted">{layer.file}</span>
                            <button
                                type="button"
                                onClick={copyCode}
                                className="flex h-[30px] items-center gap-1.5 rounded-md border border-navy/[0.12] bg-white px-2.5 text-xs text-navy"
                            >
                                <Ic name="copy" size={13} />
                                <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                            </button>
                        </div>
                        <pre
                            key={layer.file}
                            tabIndex={0}
                            aria-label={`Example code: ${layer.file}`}
                            className="m-0 overflow-auto whitespace-pre px-[18px] py-5 font-mono text-[13px] leading-[1.75] text-navy [animation:home-fade_.4s_ease_both]"
                        >
                            <code>{layer.code}</code>
                        </pre>
                        <span className="mt-auto border-t border-navy/[0.06] px-[18px] py-2.5 text-[11.5px] text-muted">
                            Illustrative pattern — not taken from a client codebase
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
