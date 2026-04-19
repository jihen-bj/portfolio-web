/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { yellow:'#F5A623', red:'#E84040', teal:'#4BBAB5', dark:'#1A1A1A' }
      },
      fontFamily: { sans: ['Inter','Segoe UI','sans-serif'] }
    }
  },
  plugins: []
}
