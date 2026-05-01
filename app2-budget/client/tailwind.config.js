/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50:'#eefdf5', 100:'#d2f9e6', 500:'#16a34a', 600:'#15803d', 700:'#166534' },
        slate: { 750:'#293548' },
      },
    },
  },
  plugins: [],
};
