export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'Anton', 'sans-serif'],
        heading: ['Montserrat', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        vault: {
          bg: '#141414',
          panel: '#181818',
          card: '#2f2f2f',
          red: '#e50914',
          redHover: '#f40612',
          muted: '#b3b3b3',
        },
      },
      boxShadow: {
        glow: '0 18px 45px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};

