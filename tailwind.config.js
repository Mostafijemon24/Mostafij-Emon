import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{ts,tsx}',
    ],

    theme: {
        extend: {
            // Design tokens from design-reference/CLAUDE.md (white page, navy #0D152C, #F4F5F8 panels).
            colors: {
                cream: '#F4F5F8',
                sand: '#F4F5F8',
                navy: '#0D152C',
                body: '#3A3F55',
                ink: '#4A4F63',
                muted: '#5E6275',
                teal: '#17896A',
                mint: '#3CC29A',
                'mint-soft': '#E7F5F0',
                sun: '#F2C94C',
                field: '#F8F9FB',
                danger: '#B3261E',
            },
            fontFamily: {
                sans: ['Lexend', ...defaultTheme.fontFamily.sans],
                display: ['Syne', 'sans-serif'],
            },
            borderRadius: {
                card: '8px',
            },
            boxShadow: {
                card: '0 10px 30px -12px rgba(13,21,44,0.14)',
                'card-soft': '0 10px 30px -12px rgba(13,21,44,0.12)',
            },
            screens: {
                // The header swaps to the mobile menu below this width.
                nav: '1120px',
            },
            keyframes: {
                rise: {
                    from: { opacity: '0', transform: 'translateY(16px)' },
                    to: { opacity: '1', transform: 'none' },
                },
            },
            animation: {
                rise: 'rise .35s ease both',
                'rise-slow': 'rise .4s ease both',
                'rise-fast': 'rise .3s ease both',
            },
        },
    },

    plugins: [forms],
};
