/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0F1115',
          card: '#161A20',
          elevated: '#1C2028',
          border: '#252A32',
        },
        accent: {
          DEFAULT: '#7C6FF7',
          dim: '#7C6FF720',
          glow: '#7C6FF740',
        },
        text: {
          primary: '#E8EAF0',
          secondary: '#8B8FA8',
          muted: '#4A4F64',
        },
        status: {
          enquiry: '#F59E0B',
          design: '#7C6FF7',
          execution: '#3B82F6',
          handover: '#10B981',
        }
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.6)',
        'card-hover': '0 4px 20px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,111,247,0.1)',
        'glow': '0 0 20px rgba(124,111,247,0.15)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      }
    },
  },
  plugins: [],
}
