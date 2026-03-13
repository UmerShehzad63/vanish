/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: '#1A1A2E',
        'deep-navy': '#0D0D1A',
        midnight: '#1A1A2E',
        slate: '#2A2A40',
        divider: '#2A2A40',
        crimson: '#E94560',
        amber: '#F5A623',
        ghost: '#E0E0E0',
        muted: '#6B6B80',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '20px',
      },
      animation: {
        'pulse-slow': 'pulse-countdown 1.5s ease-in-out infinite',
        'float': 'float 2s ease-in-out infinite',
        'slide-up': 'slideUp 300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        'fade-in': 'fadeIn 200ms ease-out',
        'fade-out': 'fadeOut 400ms ease-in',
        'micro-bounce': 'microBounce 150ms ease-out',
      },
      keyframes: {
        'pulse-countdown': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeOut: {
          '0%': { opacity: '1', transform: 'scale(1)' },
          '100%': { opacity: '0', transform: 'scale(0.95)' },
        },
        microBounce: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
