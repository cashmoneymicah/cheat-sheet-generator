import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      spacing: {
        'a4-width': '210mm',
        'a4-height': '297mm',
        'a4-landscape-width': '297mm',
        'a4-landscape-height': '210mm',
      },
    },
  },
  plugins: [],
};

export default config;
