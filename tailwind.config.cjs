/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './pages/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        svara: {
          green: '#50816b',
          'green-dark': '#4a8a8c',
          'green-darker': '#2e6466',
          'green-deep': '#2a5557',
          'green-very-dark': '#1f4446',
        },
        gold: {
          DEFAULT: '#e6cdb5',
          light: '#f0d9c2',
          lighter: '#f6e6d9',
          bright: '#d8b88a',
        },
        teal: {
          DEFAULT: '#1e5a5e',
          dark: '#163f43',
          'very-dark': '#0a1f20',
        },
        bg: {
          dark: '#060d0e',
          light: '#f0ece4',
          cream: '#e8e2d8',
          offwhite: '#f5f0e8',
          'offwhite-dark': '#ede8dc',
          sparkle: '#f0eee9',
        },
        ink: {
          DEFAULT: '#0e2425',
          light: '#e8dcc8',
          accent: '#e6cdb5',
          'teal-dark': '#1a3c3f',
          'teal-medium': '#2a5254',
        },
      },
    },
  },
  plugins: [],
}
