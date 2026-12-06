import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#FF8A24', dark: '#D96A0B', soft: '#352416' },
        accent: { DEFAULT: '#FFB15C', soft: '#352719', text: '#FFB15C' },
        bg: '#101216', ink: '#F4F5F7', muted: '#A0A7B2', line: '#303640', neutral: '#20252E',
        danger: { DEFAULT: '#F05B61', soft: '#3A2025' },
        info: { DEFAULT: '#65A7FF', soft: '#1D2B40' },
        success: { DEFAULT: '#55C58A', soft: '#1C3329' }
      },
      boxShadow: { card: '0 12px 32px rgba(0,0,0,0.22)' },
      fontFamily: { sans: ['var(--font-ubuntu)', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
};
export default config;
