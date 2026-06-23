/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#fdf8f0',
          100: '#faebd7',
          200: '#f0c97a',
          300: '#e6a832',
          400: '#c9922a',
          500: '#a87020',
          DEFAULT: '#C9A96E',
          600: '#8a5a16',
          700: '#6b440f',
          800: '#4c2f09',
          900: '#2e1c05',
        },
        dark: {
          100: '#1a1a2e',
          200: '#16213e',
          300: '#0f3460',
          bg:  '#0D0D0F',
          card:'#111118',
          border: '#2a2a3a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse-gold': 'pulseGold 2s infinite',
      },
      keyframes: {
        fadeIn:    { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp:   { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        slideIn:   { '0%': { opacity: 0, transform: 'translateX(-20px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
        pulseGold: { '0%,100%': { boxShadow: '0 0 0 0 rgba(201,169,110,0.4)' }, '50%': { boxShadow: '0 0 0 8px rgba(201,169,110,0)' } },
      },
      backgroundImage: {
        'gradient-luxury': 'linear-gradient(135deg, #0D0D0F 0%, #1a1a2e 50%, #0D0D0F 100%)',
        'gradient-gold':   'linear-gradient(90deg, #C9A96E, #e6c87a, #C9A96E)',
      },
    },
  },
  plugins: [],
};
