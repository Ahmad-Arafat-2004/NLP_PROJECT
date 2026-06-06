export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#F2F2F2',
        surface: '#FFFFFF',
        'meu-red': '#9B283C',
        'meu-dark': '#8E1F33',
        'meu-light': '#C84B5C',
        'meu-deep': '#6B1224',
        'text-primary': '#111111',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'meu': '0 0 20px rgba(155,40,60,0.35), 0 0 40px rgba(155,40,60,0.15)',
        'meu-sm': '0 0 10px rgba(155,40,60,0.25)',
        'meu-lg': '0 0 35px rgba(155,40,60,0.55), 0 0 70px rgba(155,40,60,0.25)',
        'card': '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.05)',
        'card-hover': '0 8px 40px rgba(155,40,60,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        'glass': '0 8px 32px rgba(0,0,0,0.12)',
        'neon-purple': '0 0 0px transparent',
        'neon-sm': '0 0 10px rgba(155,40,60,0.25)',
        'neon-lg': '0 0 35px rgba(155,40,60,0.55)',
        'neon-purple-legacy': '0 0 0px transparent',
      },
      backgroundImage: {
        'meu-radial': 'radial-gradient(ellipse at center, rgba(155,40,60,0.15) 0%, transparent 70%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'shimmer': 'shimmer 2s linear infinite',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(155,40,60,0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(155,40,60,0.7), 0 0 80px rgba(155,40,60,0.35)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideInRight: {
          '0%': { opacity: 0, transform: 'translateX(20px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
