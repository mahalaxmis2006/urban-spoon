/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        plum: {
          DEFAULT: '#211421',
          deep: '#180E18',
          surface: '#2A1A2B',
          border: 'rgba(246, 240, 231, 0.14)',
        },
        porcelain: {
          DEFAULT: '#F1EBDD',
          warm: '#E6DEC9',
          border: 'rgba(37, 23, 39, 0.15)',
        },
        chartreuse: '#D6FF52',
        lilac: '#B8A3C9',
        ivory: '#F6F0E7',
        ink: '#251727',
        lavender: '#95879A',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        editorial: '0.22em',
        tightest: '-0.04em',
      },
    },
  },
  plugins: [],
};
