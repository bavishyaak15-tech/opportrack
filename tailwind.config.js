/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        teal: { 950: '#082f32', 900: '#0b3d3b', 800: '#10534d', 700: '#176a5d' },
        mint: { 50: '#effaf5', 100: '#d9f2e7', 200: '#b5e5d1' },
        ivory: '#faf9f5',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 12px 40px rgba(11, 61, 59, .07)' },
    },
  },
  plugins: [],
};
