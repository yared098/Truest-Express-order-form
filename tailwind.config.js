/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './app.js'],
  theme: {
    extend: {
      colors: {
        tg: {
          bg: 'var(--tg-theme-bg-color, #ffffff)',
          secondary: 'var(--tg-theme-secondary-bg-color, #f1f1f1)',
          text: 'var(--tg-theme-text-color, #000000)',
          hint: 'var(--tg-theme-hint-color, #707579)',
          link: 'var(--tg-theme-link-color, #2481cc)',
          btn: 'var(--tg-theme-button-color, #2481cc)',
          'btn-text': 'var(--tg-theme-button-text-color, #ffffff)',
        },
      },
    },
  },
  plugins: [],
};
