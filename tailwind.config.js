/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        krishi: {
          light: '#e8f5e9',
          primary: '#2e7d32',
          dark: '#1b5e20',
          accent: '#ff8f00'
        }
      }
    },
  },
  plugins: [],
}