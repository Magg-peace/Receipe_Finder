/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef5ee',
          100: '#fde9d7',
          200: '#facfae',
          300: '#f7ae7a',
          400: '#f38244',
          500: '#f06220',
          600: '#e14716',
          700: '#ba3414',
          800: '#942b18',
          900: '#772616',
        },
      },
    },
  },
  plugins: [],
}
