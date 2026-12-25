/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Hanken', 'system-ui', 'sans-serif'], serif: ['Newsreader', 'Georgia', 'serif'] },
      // Jornal: 60% white and pale rose, 30% wine, 10% apricot
      colors: {
        page: '#faf6f7', card: '#ffffff', line: '#ecdfe3', edge: '#a8909a',
        ink: '#25151c', body: '#46323b', soft: '#5c4851', muted: '#725d67',
        wine: { DEFAULT: '#6b1f3c', dark: '#521329', pale: '#f6e7ec' }, apricot: { DEFAULT: '#ff9a62', pale: '#ffe9dc' },
        good: '#1d6b45', warn: '#8a5200', bad: '#b3261e',
      },
    },
  },
  plugins: [],
}
