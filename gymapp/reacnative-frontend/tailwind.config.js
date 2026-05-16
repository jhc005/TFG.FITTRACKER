/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,tsx}', './components/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Paleta rojos y negros: se remapea la escala "indigo" (acento
        // histórico de la app) a la escala roja de Tailwind, de modo que
        // todas las clases *-indigo-* existentes pasan a renderizar rojo
        // conservando las relaciones de contraste claro/oscuro.
        indigo: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
          950: '#450A0A',
        },
      },
    },
  },
  plugins: [],
};
