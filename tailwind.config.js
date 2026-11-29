/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FC8019', dark: '#E46F0A', light: '#FFF1E6' },
        charcoal: '#282C3F',
        canvas: '#F7F7F7',
        muted: '#686B78',
        success: '#60B246',
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 1px 2px rgba(40,44,63,.04), 0 4px 16px rgba(40,44,63,.06)',
        lift: '0 8px 28px rgba(40,44,63,.12)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'none' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: 0 }, '70%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)', opacity: 1 } },
        slideUp: { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'none' } },
      },
      animation: {
        fadeUp: 'fadeUp .35s ease-out both',
        pop: 'pop .45s ease-out both',
        slideUp: 'slideUp .3s ease-out both',
      },
    },
  },
  plugins: [],
};
