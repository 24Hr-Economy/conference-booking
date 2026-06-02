/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        // Distinctive serif display + clean grotesque body
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // Refined corporate palette: deep ink, warm cream, brass accent
        ink: {
          50: '#f6f6f5',
          100: '#e7e7e5',
          200: '#cfcfcb',
          300: '#a8a8a2',
          400: '#7a7a73',
          500: '#5a5a54',
          600: '#3f3f3a',
          700: '#2a2a26',
          800: '#1a1a17',
          900: '#0e0e0c',
        },
        cream: {
          50: '#fdfcf8',
          100: '#faf8f1',
          200: '#f3efe2',
        },
        brass: {
          400: '#c9a96a',
          500: '#b8924d',
          600: '#9a7838',
          700: '#7a5d28',
        },
        sage: {
          400: '#8aa37b',
          500: '#6b8961',
          600: '#536d4b',
        },
        rust: {
          400: '#c97a5a',
          500: '#b35c3d',
          600: '#8e4530',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(14,14,12,0.04), 0 4px 12px rgba(14,14,12,0.04)',
        card: '0 1px 3px rgba(14,14,12,0.06), 0 8px 24px rgba(14,14,12,0.06)',
      },
      borderRadius: {
        'xl2': '1.25rem',
      },
    },
  },
  plugins: [],
};
