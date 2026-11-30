/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF8F3',
        blush: '#F6D5D0',
        peach: '#F4B9A3',
        plum: { DEFAULT: '#5B2A4A', light: '#7A4565', dark: '#431D36' },
        sage: { DEFAULT: '#CFE3D4', dark: '#3F6B4C' },
        rose: { soft: '#FBE9E5' },
        alert: '#B3423A',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 24px -8px rgba(91,42,74,0.18)',
        card: '0 2px 12px -4px rgba(91,42,74,0.12)',
      },
    },
  },
  plugins: [],
};
