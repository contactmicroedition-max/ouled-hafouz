/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eff5fb',
          100: '#dceaf4',
          500: '#1F4E79',
          600: '#17406a',
          700: '#103250',
        },
      },
    },
  },
  plugins: [],
};
