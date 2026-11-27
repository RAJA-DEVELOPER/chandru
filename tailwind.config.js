/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050407',
        ink: '#0b0910',
        violet: '#a98cf5',
        photon: '#c6b4ff',
        rose: '#f2a3c4',
        silver: '#e9e5f2',
      },
      fontFamily: {
        display: ['Syne Variable', 'sans-serif'],
        body: ['Manrope Variable', 'sans-serif'],
        serif: ['Instrument Serif', 'serif'],
        mono: ['JetBrains Mono Variable', 'monospace'],
      },
    },
  },
  plugins: [],
};
