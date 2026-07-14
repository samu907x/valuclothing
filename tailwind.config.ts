import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bone: '#EFE9DE',
        card: '#FBF8F2',
        ink: '#2A2420',
        inksoft: '#6b6157',
        plum: '#6E2A3D',
        plumdark: '#54202F',
        moss: '#6F7F5C',
        rust: '#B5573C',
        gold: '#A9814A',
        line: '#d9d1c1',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
