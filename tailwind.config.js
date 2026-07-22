/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'Times New Roman', 'serif'],
      },
      colors: {
        cream: {
          DEFAULT: '#f7f4ef',
          dark: '#ede8df',
        },
        sage: {
          DEFAULT: '#e4ebe0',
          light: '#f0f4ed',
        },
        forest: {
          DEFAULT: '#1e3d32',
          dark: '#152a22',
          muted: '#3d5c50',
        },
        charcoal: '#1a1a1a',
      },
    },
  },
  plugins: [],
};
