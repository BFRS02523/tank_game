/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        product: {
          DEFAULT: '#f97316',
          dark: '#c2410c',
          light: '#fed7aa',
        },
        datascience: {
          DEFAULT: '#8b5cf6',
          dark: '#6d28d9',
          light: '#ddd6fe',
        },
        engineering: {
          DEFAULT: '#22c55e',
          dark: '#15803d',
          light: '#bbf7d0',
        },
        game: {
          bg: '#0f1117',
          surface: '#1a1d2e',
          border: '#2d3148',
          accent: '#6366f1',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-fast': 'pulse 0.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-sm': 'bounce 0.6s infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        countdown: 'countdownAnim 0.8s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0', transform: 'translateY(-8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        countdownAnim: { '0%': { transform: 'scale(2)', opacity: '0' }, '50%': { opacity: '1' }, '100%': { transform: 'scale(1)', opacity: '1' } },
      },
    },
  },
  plugins: [],
};
