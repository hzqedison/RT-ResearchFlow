/** @type {import('tailwindcss').Config} */
const googleNeutral = {
  50: '#f8f9fa',
  100: '#f1f3f4',
  200: '#e8eaed',
  300: '#dadce0',
  400: '#bdc1c6',
  500: '#80868b',
  600: '#5f6368',
  700: '#3c4043',
  800: '#282a2c',
  900: '#1e1f20',
  950: '#131314',
}

const googleBlue = {
  50: '#e8f0fe',
  100: '#d2e3fc',
  200: '#aecbfa',
  300: '#8ab4f8',
  400: '#669df6',
  500: '#4285f4',
  600: '#1a73e8',
  700: '#1967d2',
  800: '#185abc',
  900: '#174ea6',
  950: '#0d2955',
}

module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,html}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Google Sans',
          'Roboto',
          'PingFang SC',
          'Microsoft YaHei',
          'Hiragino Sans GB',
          'Noto Sans SC',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      colors: {
        slate: googleNeutral,
        gray: googleNeutral,
        blue: googleBlue,
        cyan: googleBlue,
        gblue: googleBlue,
        critical: {
          DEFAULT: '#d93025',
          light: '#fce8e6',
          border: '#f6aea9',
        },
        important: {
          DEFAULT: '#e37400',
          light: '#fef7e0',
          border: '#fde293',
        },
        general: {
          DEFAULT: '#1a73e8',
          light: '#e8f0fe',
          border: '#aecbfa',
        },
      },
      boxShadow: {
        'g-1': 'var(--g-shadow-1)',
        'g-2': 'var(--g-shadow-2)',
        'g-3': 'var(--g-shadow-3)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
