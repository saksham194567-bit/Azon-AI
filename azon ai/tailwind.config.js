/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#05080F',
          900: '#070B14',
          850: '#0A1120',
          800: '#0D1626',
          700: '#121E33',
          600: '#1A2942',
        },
        line: 'rgba(148,163,184,0.14)',
        electric: '#4C8DFF',
        violet: '#8B5CF6',
        lavender: '#C7B7F2',
        ivory: '#F3EFE7',
        amber: '#E8B25C',
        mint: '#48C79A',
        coral: '#F0716B',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px', letterSpacing: '0.08em' }],
      },
      borderRadius: { xl2: '18px' },
      boxShadow: {
        panel: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 24px 60px -30px rgba(0,0,0,0.8)',
        lift: '0 18px 40px -24px rgba(3,8,20,0.9)',
      },
      keyframes: {
        breathe: { '0%,100%': { opacity: '0.55' }, '50%': { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      animation: {
        breathe: 'breathe 2.6s ease-in-out infinite',
        slideUp: 'slideUp .28s cubic-bezier(.2,.7,.3,1) both',
        shimmer: 'shimmer 2.4s linear infinite',
      },
    },
  },
  plugins: [],
}
