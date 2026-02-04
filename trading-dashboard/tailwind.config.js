/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        'graphite-900': '#0b0d17',
        'graphite-800': '#131626',
        'graphite-700': '#1c2035',
        'accent-cyan': '#1ff2ff',
        'accent-magenta': '#ff1fd1',
        'accent-amber': '#ffb026'
      },
      boxShadow: {
        neon: '0 0 25px rgba(31, 242, 255, 0.35)'
      },
      fontFamily: {
        mono: ['"Space Mono"', 'monospace']
      }
    },
  },
  plugins: [],
};
