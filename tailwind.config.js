/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        signal: '#E82127',
        ember: '#FF6166',
        obsidian: '#050505',
        panel: '#0B0F15',
        slate: '#94A3B8',
        line: 'rgba(255,255,255,0.10)',
        success: '#4ADE80',
        warning: '#F59E0B',
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        display: ['"Sora"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        panel: '0 24px 72px rgba(0, 0, 0, 0.45)',
        glow: '0 0 0 1px rgba(255,255,255,0.08), 0 24px 100px rgba(232, 33, 39, 0.18)',
      },
      backgroundImage: {
        'panel-sheen':
          'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02) 32%, transparent 62%)',
      },
      animation: {
        grid: 'grid-shift 18s linear infinite',
        pulsepath: 'pulse-path 3.2s ease-in-out infinite',
        float: 'float 9s ease-in-out infinite',
      },
      keyframes: {
        'grid-shift': {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(-64px, -64px, 0)' },
        },
        'pulse-path': {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}
