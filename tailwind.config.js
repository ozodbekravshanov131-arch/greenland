/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        app: '#0B0F0E',
        surface: '#121816',
        border: '#222B27',
        forest: '#E8F0EC',
        mint: '#0B0F0E',
        danger: '#EF4444',
        emerald: {
          50: '#E8F0EC',
          100: '#D5E4DB',
          200: '#B9CFC0',
          300: '#A3E635',
          400: '#A3E635',
          500: '#10B981',
          600: '#059669',
          700: '#222B27',
          800: '#121816',
          900: '#121816',
          950: '#0B0F0E',
        },
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
