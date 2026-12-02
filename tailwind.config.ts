import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#0F6B4F', dark: '#0A4D39', soft: '#E3F2EC' },
        accent: { DEFAULT: '#F2B33D', soft: '#FDF1D6', text: '#9A6A00' },
        bg: '#F5F7F4', ink: '#13201B', muted: '#6B7A73', line: '#E4E9E6', neutral: '#EEF1EF',
        danger: { DEFAULT: '#D64545', soft: '#FCE8E8' },
        info: { DEFAULT: '#2F6FDE', soft: '#E5EEFC' },
        success: { DEFAULT: '#1E9E6A', soft: '#DFF5EA' }
      },
      boxShadow: { card: '0 4px 16px rgba(18,33,26,0.08)' },
      fontFamily: { sans: ['var(--font-ubuntu)', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
};
export default config;
