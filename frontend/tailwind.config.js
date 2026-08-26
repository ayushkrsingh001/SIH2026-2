/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: '#f8faf7',
        'surface-dim': '#d8dbd8',
        'surface-bright': '#f8faf7',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f2f4f1',
        'surface-container': '#eceeeb',
        'surface-container-high': '#e7e9e6',
        'surface-container-highest': '#e1e3e0',
        'on-surface': '#191c1b',
        'on-surface-variant': '#404940',
        primary: '#004c22',
        'on-primary': '#ffffff',
        'primary-container': '#166534',
        'on-primary-container': '#93e0a2',
        secondary: '#325f9b',
        'on-secondary': '#ffffff',
        error: '#ba1a1a',
        'on-error': '#ffffff',
      },
      fontFamily: {
        sans: ['Noto Sans', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'sm': '0.25rem',
        DEFAULT: '0.5rem',
        'md': '0.75rem',
        'lg': '1rem',
        'xl': '1.5rem',
        'full': '9999px',
      }
    },
  },
  plugins: [],
}
