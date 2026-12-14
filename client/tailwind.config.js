/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070B14',
          900: '#0B1120',
          850: '#10182B',
          800: '#152038',
          700: '#1E2C4A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(0, 0, 0, 0.45)',
        glow: '0 0 32px -8px rgba(59, 130, 246, 0.35)',
      },
    },
  },
  plugins: [],
};
