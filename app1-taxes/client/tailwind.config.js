/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4fb',
          100: '#d4e2f3',
          500: '#1F4E79',
          600: '#1a416a',
          700: '#163759',
        },
      },
    },
  },
  plugins: [],
};
