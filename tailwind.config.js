/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0b0c0f',
          900: '#12141a',
          800: '#1a1d25',
          700: '#242730',
          600: '#33373f',
          500: '#4a4e58',
          400: '#6b6f79',
          300: '#8f939c',
          200: '#b8bbc2',
          100: '#e2e4e8',
          50: '#f5f6f8',
        },
        paper: '#faf9f6',
        accent: {
          DEFAULT: '#3454d1',
          dark: '#28409e',
        },
        danger: '#c4432b',
        warn: '#b9852b',
        note: '#5b6472',
      },
      fontFamily: {
        display: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 2px rgba(15, 15, 20, 0.04), 0 1px 0 rgba(15,15,20,0.03)',
        pop: '0 8px 24px rgba(15, 15, 20, 0.10)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.35s ease-out both',
        pulseDot: 'pulseDot 1.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
