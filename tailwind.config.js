/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        'xs': '480px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      colors: {
        rose: {
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#ec4899',
          600: '#db2777',
          700: '#be185d',
        },
        sage: {
          50: '#f6fcf8',
          100: '#eaf8f1',
          200: '#dceee5',
          500: '#68ad93',
          600: '#4e8d75',
        },
        warm: {
          50: '#faf9f6', // Off-white cream
          100: '#f5f5f0',
        }
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        'full': '9999px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'glow': '0 0 15px rgba(251, 113, 133, 0.3)',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '65ch',
            color: '#4a4a4a',
            lineHeight: '1.8',
            h1: {
              fontFamily: 'Quicksand, sans-serif',
              fontWeight: '600',
              color: '#be123c',
            },
            h2: {
              fontFamily: 'Quicksand, sans-serif',
              fontWeight: '500',
              color: '#be123c',
            },
            h3: {
              fontFamily: 'Quicksand, sans-serif',
              fontWeight: '500',
              color: '#be123c',
            },
          },
        },
      },
    },
  },
  plugins: [],
};