/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        plotwist: {
          bg: '#4B3BFF',
          truth: '#00B87C',
          joker: '#F04438',
          dare: '#FFC436',
          checkpoint: '#F28C38',
          special: '#7A63FF',
          waveDark: '#1C5DB2',
          waveMid: '#3A8CE0',
          waveLight: '#6CB8F5',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
