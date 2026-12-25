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
        // 2026 refresh palette, pulled from the logo
        paper: { DEFAULT: '#F6EEE1', card: '#FFFBF4', deep: '#F1E5D1', tan: '#EFE4D2' },
        ink: { DEFAULT: '#2A1B14', soft: '#4A3A30', muted: '#6E5A4C' },
        line: { DEFAULT: '#E6D8C3', strong: '#D9C7AD', dash: '#C9B394' },
        brick: { DEFAULT: '#8E1410', dark: '#6B0E0B' },
        marigold: { DEFAULT: '#F2A900', soft: '#FBF1D6' },
        olive: { DEFAULT: '#5C6824' },
        // Legacy names now point at the 2026 palette, so older screens pick up the new look
        burgundy: { DEFAULT: '#8E1410', dark: '#6B0E0B', light: '#A8231C' },
        gold: { DEFAULT: '#F2A900', light: '#FBF1D6', dark: '#C98C00' },
        cream: { DEFAULT: '#F6EEE1', light: '#FFFBF4', dark: '#EFE4D2' },
        white: '#FFFBF4',
        // Warm greys (paper and ink tones) in place of the cool defaults
        gray: {
          50: '#FBF6EE', 100: '#F3EADC', 200: '#E6D8C3', 300: '#D9C7AD', 400: '#9C8573',
          500: '#7A6556', 600: '#6E5A4C', 700: '#4A3A30', 800: '#2A1B14', 900: '#1E130E',
        },
      },
      fontFamily: {
        script: ['Pacifico', 'cursive'],
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"Work Sans"', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
        sans: ['"Work Sans"', 'system-ui', 'sans-serif'],
      },
      fontWeight: {
        extrabold: '700',
      },
      boxShadow: {
        'card': '0 1px 2px rgba(42, 27, 20, 0.06), 0 6px 20px rgba(42, 27, 20, 0.06)',
        'card-hover': '0 2px 4px rgba(42, 27, 20, 0.08), 0 12px 32px rgba(42, 27, 20, 0.10)',
        'header': '0 1px 0 #E6D8C3',
        'gold': '0 4px 14px rgba(242, 169, 0, 0.25)',
        'gold-hover': '0 6px 20px rgba(242, 169, 0, 0.35)',
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};

export default config;
