/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        michi: {
          orange: '#F58A4A',
          cream: '#FBE9D7',
          dark: '#2E2A2A',
          coin: '#F4C443',
          sky: '#9EC9E8',
          purple: '#7E6BD0',
        },
      },
      fontFamily: {
        sans: ['"Nunito"', '"Quicksand"', 'system-ui', 'sans-serif'],
        display: ['"Fredoka"', '"Nunito"', 'sans-serif'],
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
      },
      animation: {
        floaty: 'floaty 2.4s ease-in-out infinite',
        sparkle: 'sparkle 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
