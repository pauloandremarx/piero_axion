/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    screens: {
      mobile: '0px',
      tablet: '768px',
      desktop: '1280px',
    },
    extend: {
      colors: {
        noir: '#0A0A0A',
        ivory: '#F5F5F5',
        tobacco: '#C6A15B',
        sand: '#E7E0D4',
        bronze: '#8E7240',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        sans: ['"Outfit"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 30px rgba(0, 0, 0, 0.08)',
        luxe: '0 20px 80px rgba(0, 0, 0, 0.16)',
      },
      backgroundImage: {
        'hero-fade':
          'linear-gradient(90deg, rgba(10,10,10,0.86) 0%, rgba(10,10,10,0.48) 38%, rgba(10,10,10,0.1) 100%)',
      },
      letterSpacing: {
        luxe: '0.32em',
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        reveal: 'reveal 0.7s ease forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        reveal: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
