import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          500: '#14B8A6',
        }
      },
      boxShadow: {
        'fab': '0 4px 12px rgba(20,184,166,0.4)',
        'menu': '0 8px 32px rgba(0,0,0,0.2)',
        'card': '0 2px 8px rgba(0,0,0,0.1)',
      }
    },
  },
  plugins: [typography],
}
