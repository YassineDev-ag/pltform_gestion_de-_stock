import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary:  '#e30613',
        secondary:'#f18d00',
        violet:   '#634BBE',
        dark:     '#0E0C15',
        bg:       '#F0EEF8',
        card:     '#FFFFFF',
        txt:      '#0E0C15',
        txt2:     '#7B7A8A',
        border:   'rgba(14,12,21,.08)',
        'violet-light': '#EEE9FF',
      },
      fontFamily: {
        grotesk: ['Space Grotesk', 'sans-serif'],
        jakarta: ['Plus Jakarta Sans', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      boxShadow: {
        card:  '0 1px 3px rgba(14,12,21,.06), 0 4px 16px rgba(14,12,21,.06)',
        card2: '0 2px 8px rgba(14,12,21,.08), 0 12px 32px rgba(14,12,21,.08)',
        modal: '0 8px 40px rgba(14,12,21,.18)',
        toast: '0 4px 24px rgba(14,12,21,.14)',
        glow:  '0 0 40px rgba(227,6,19,.15)',
        'glow-v':'0 0 40px rgba(99,75,190,.2)',
      },
      keyframes: {
        slideUp:   { '0%':{ transform:'translateY(14px)',opacity:'0' }, '100%':{ transform:'translateY(0)',opacity:'1' } },
        fadeIn:    { '0%':{ opacity:'0' }, '100%':{ opacity:'1' } },
        slideInR:  { '0%':{ transform:'translateX(110%)',opacity:'0' }, '100%':{ transform:'translateX(0)',opacity:'1' } },
        scaleIn:   { '0%':{ transform:'scale(.96)',opacity:'0' }, '100%':{ transform:'scale(1)',opacity:'1' } },
        shimmer:   { '0%':{ backgroundPosition:'-400px 0' }, '100%':{ backgroundPosition:'400px 0' } },
        float:     { '0%,100%':{ transform:'translateY(0)' }, '50%':{ transform:'translateY(-6px)' } },
        pulse2:    { '0%,100%':{ opacity:'1' }, '50%':{ opacity:'.4' } },
      },
      animation: {
        slideUp:  'slideUp .22s cubic-bezier(.4,0,.2,1)',
        fadeIn:   'fadeIn .18s ease',
        slideInR: 'slideInR .28s cubic-bezier(.4,0,.2,1)',
        scaleIn:  'scaleIn .18s cubic-bezier(.4,0,.2,1)',
        float:    'float 3s ease-in-out infinite',
        pulse2:   'pulse2 2s ease-in-out infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-primary':    'radial-gradient(at 40% 20%, rgba(227,6,19,.12) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(241,141,0,.08) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(99,75,190,.1) 0px, transparent 50%)',
        'mesh-dark':       'radial-gradient(at 20% 30%, rgba(227,6,19,.25) 0px, transparent 50%), radial-gradient(at 80% 80%, rgba(99,75,190,.3) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
}
export default config
