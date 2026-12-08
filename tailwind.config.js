/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          900: '#101218',
          950: '#09090b',
        },
      },
      boxShadow: {
        glow: '0 0 30px -10px rgba(6, 182, 212, 0.35)',
        'glow-emerald': '0 0 28px -10px rgba(16, 185, 129, 0.35)',
        'glow-rose': '0 0 28px -10px rgba(244, 63, 94, 0.35)',
      },
    },
  },
  plugins: [],
};
