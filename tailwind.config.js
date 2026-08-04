import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#0B1120',
          light: '#F8FAFC',
        },
        surface: {
          DEFAULT: '#111827',
          light: '#FFFFFF',
        },
        primary: {
          DEFAULT: '#7C3AED',
          50: '#F3EBFE',
          100: '#E5D4FD',
          200: '#CBA9FB',
          300: '#B17EF9',
          400: '#9753F7',
          500: '#7C3AED',
          600: '#6423D1',
          700: '#4C1BA1',
          800: '#341271',
          900: '#1C0A41',
        },
        secondary: {
          DEFAULT: '#22D3EE',
          50: '#E9FCFE',
          100: '#C7F7FC',
          200: '#95EFFA',
          300: '#63E7F7',
          400: '#3ADCF3',
          500: '#22D3EE',
          600: '#0FADC7',
          700: '#0C8698',
          800: '#095F6C',
          900: '#053841',
        },
        accent: {
          DEFAULT: '#F59E0B',
          50: '#FEF6E7',
          100: '#FCE7BE',
          200: '#FAD48C',
          300: '#F8C15A',
          400: '#F6AF2E',
          500: '#F59E0B',
          600: '#C77F09',
          700: '#996107',
          800: '#6B4304',
          900: '#3D2502',
        },
        success: '#10B981',
        danger: '#EF4444',
        warning: '#F59E0B',
      },
      fontFamily: {
        sans: ['"Inter var"', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Cal Sans"', '"Inter var"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(124, 58, 237, 0.5)',
        'glow-cyan': '0 0 40px -10px rgba(34, 211, 238, 0.5)',
        soft: '0 2px 20px -4px rgba(0, 0, 0, 0.15)',
        card: '0 4px 24px -6px rgba(0, 0, 0, 0.25)',
        'card-light': '0 4px 24px -6px rgba(15, 23, 42, 0.08)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-delay': 'float 6s ease-in-out 2s infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
        ripple: 'ripple 0.6s linear',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0) translateX(0)' },
          '50%': { transform: 'translateY(-20px) translateX(10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: 0.6 },
          '100%': { transform: 'scale(4)', opacity: 0 },
        },
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)',
      },
    },
  },
  plugins: [typography],
};
