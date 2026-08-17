/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: '#FAF7F0',
          100: '#F0EBE0',
          200: '#E5DED0',
          300: '#D5CFC0',
        },
        ink: {
          700: '#2C2416',
          500: '#5C4F3A',
          300: '#8A7D68',
        },
        accent: {
          copper: '#B8763E',
          teal: '#3D6960',
        },
        timeline: {
          barA: '#C17A3A',
          barB: '#3D6960',
          overlap: '#E8C547',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Libre Baskerville', 'serif'],
        sans: ['system-ui', '-apple-system', 'sans-serif'],
      },
      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      },
    },
  },
  plugins: [],
}
