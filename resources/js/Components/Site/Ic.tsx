import { CSSProperties } from 'react';

/**
 * Icons, drawn the way the design prototype drew them.
 *
 * <Ic name="arrow-right" /> — a Lucide icon by its kebab-case name, served from /icons/*.svg
 * (the full Lucide 0.460 set is self-hosted). Renders black, like the prototype's <img> icons;
 * pass `invert` for a white icon on a dark/teal surface.
 *
 * <Mei name="mail" /> — the owner's teal PNG icon set in /images/icons/*.png.
 */
type Props = { name: string; size?: number; className?: string; style?: CSSProperties; invert?: boolean; alt?: string };

export function Ic({ name, size = 16, className, style, invert, alt = '' }: Props) {
    return (
        <img
            src={`/icons/${name}.svg`}
            width={size}
            height={size}
            alt={alt}
            aria-hidden={alt ? undefined : true}
            loading="lazy"
            decoding="async"
            className={className}
            style={invert ? { filter: 'invert(1)', ...style } : style}
        />
    );
}

export function Mei({ name, size = 18, className, style, alt = '' }: Props) {
    return (
        <img
            src={`/images/icons/${name}.png`}
            width={size}
            height={size}
            alt={alt}
            aria-hidden={alt ? undefined : true}
            loading="lazy"
            decoding="async"
            className={className}
            style={style}
        />
    );
}

// Lucide name -> owner icon name, exactly as the prototype's MEI map. MI() picks the owner icon
// when one exists and falls back to Lucide.
const MEI: Record<string, string> = {
    smartphone: 'mobile', 'phone-call': 'phone', 'search-check': 'search', braces: 'code', gauge: 'gauge',
    'pencil-ruler': 'pen', target: 'target', 'shield-check': 'shield', handshake: 'handshake', mail: 'mail',
    phone: 'phone', globe: 'globe', rocket: 'rocket', 'life-buoy': 'heart', map: 'pin', 'pen-tool': 'pen',
    'file-text': 'doc', 'list-checks': 'check', 'refresh-cw': 'clock', 'trending-up': 'chart',
    'mail-check': 'mail', video: 'chat',
};

export function MI({ name, size = 18, className, style }: Props) {
    return MEI[name] ? (
        <Mei name={MEI[name]} size={size} className={className} style={style} />
    ) : (
        <Ic name={name} size={size} className={className} style={style} />
    );
}

export default Ic;
