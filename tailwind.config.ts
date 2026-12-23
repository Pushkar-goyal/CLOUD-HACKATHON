import type { Config } from 'tailwindcss';
export default { content: ['./src/**/*.{ts,tsx}'], theme: { extend: { colors: { ink: '#17233b', muted: '#7d8ba5', canvas: '#f5f7fb', blue: '#4263eb' }, boxShadow: { soft: '0 12px 36px rgba(29,45,82,.07)' } } }, plugins: [] } satisfies Config;

