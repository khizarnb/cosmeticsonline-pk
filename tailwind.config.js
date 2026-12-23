/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#000000',
          pure: '#000000',
          surface: '#111111',
          muted: '#262626',
        },
        ivory: {
          DEFAULT: '#F9F7F4',
          light: '#FFFFFF',
          base: '#F9F7F4',
          dark: '#EFEAE2',
        },
        nude: {
          DEFAULT: '#E8D6C9',
          light: '#F5ECE6',
          base: '#E8D6C9',
          dark: '#D5BCAB',
        },
        roseTaupe: {
          DEFAULT: '#C8A5A1',
          light: '#DEC5C2',
          base: '#C8A5A1',
          dark: '#B08B87',
        },
        mauve: {
          DEFAULT: '#7A4E5A',
          light: '#9E6E7C',
          base: '#7A4E5A',
          dark: '#5C3642',
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'serif'],
      },
      letterSpacing: {
        widest: '.18em',
        luxury: '.25em',
        ultra: '.35em',
      },
      scale: {
        '98': '0.98',
        '108': '1.08',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        'luxury': '0 10px 30px -10px rgba(0, 0, 0, 0.05)',
        'luxury-hover': '0 20px 35px -10px rgba(122, 78, 90, 0.14)',
        'drawer': '-10px 0 30px rgba(0, 0, 0, 0.15)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out',
        slideInRight: 'slideInRight 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        slideInLeft: 'slideInLeft 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        slideDown: 'slideDown 0.2s ease-out',
        scaleIn: 'scaleIn 0.2s ease-out',
      },
    },
  },
  plugins: [],
}
