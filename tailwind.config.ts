import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        retro: {
          bg: '#008080',
          silver: '#c0c0c0',
          blue: '#0000ff',
          yellow: '#ffff00',
          lime: '#00ff00',
          purple: '#800080',
        }
      },
      fontFamily: {
        'comic': ['Comic Sans MS', 'cursive'],
        'arial': ['Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
export default config;

