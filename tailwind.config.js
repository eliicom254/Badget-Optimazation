/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        aurora: {
          green: '#00ff88',
          blue: '#0080ff',
          purple: '#aa00ff',
        },
        cloud: {
          white: '#f0f8ff',
          gray: '#e5e7eb',
        },
        beige: '#f5f5dc',
        quite: {
          green: '#22c55e',
          beige: '#fef3c7',
        },
        early: {
          red: '#ef4444',
          blue: '#3b82f6',
          yellow: '#eab308',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        'cloud-float': 'cloudFloat 20s ease-in-out infinite',
        'aurora-wave': 'auroraWave 10s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
