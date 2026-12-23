/** @type {import('tailwindcss').Config} */

// rgb(var(--c-x) / <alpha>) so opacity modifiers (bg-primary/20) work on tokens.
const tok = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

module.exports = {
  // Class strategy: the theme is the class the inline script in app/layout.tsx
  // puts on <html>, so a stored choice can override the system preference.
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/sections/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/blog/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      'xs': '375px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      fontFamily: {
        poppins: ['var(--font-poppins)', 'sans-serif'],
      },
      // Semantic colour tokens. Values live once, as CSS variables, in
      // app/globals.css (light on :root, dark on html.dark); see the notes there.
      colors: {
        canvas: tok('canvas'),
        section: tok('section'),
        surface: tok('surface'),
        'surface-alt': tok('surface-alt'),
        raised: tok('raised'),
        'raised-2': tok('raised-2'),
        field: tok('field'),
        fg: tok('fg'),
        'fg-soft': tok('fg-soft'),
        muted: tok('muted'),
        subtle: tok('subtle'),
        'line-soft': tok('line-soft'),
        line: tok('line'),
        'line-strong': tok('line-strong'),
        'field-line': tok('field-line'),
        primary: tok('primary'),
        'primary-hover': tok('primary-hover'),
        'primary-active': tok('primary-active'),
        'on-primary': tok('on-primary'),
        'cta-ink': tok('cta-ink'),
        device: tok('device'),
        'device-button': tok('device-button'),
        'primary-ink': tok('primary-ink'),
        'primary-ink-strong': tok('primary-ink-strong'),
        'primary-soft': tok('primary-soft'),
        'primary-softer': tok('primary-softer'),
        'primary-line': tok('primary-line'),
        warm: tok('warm'),
        danger: tok('danger'),
        'danger-ink': tok('danger-ink'),
        'danger-soft': tok('danger-soft'),
        success: tok('success'),
        'success-ink': tok('success-ink'),
        'success-soft': tok('success-soft'),
        'info-ink': tok('info-ink'),
        'info-soft': tok('info-soft'),
      },
      // Bare `border` / `divide` and the focus-ring gap follow the theme too.
      borderColor: { DEFAULT: tok('line') },
      ringOffsetColor: { DEFAULT: 'rgb(var(--c-canvas))' },
      spacing: {
        '0.75': '0.1875rem', // 3px
        '1.25': '0.3125rem', // 5px
        '4.5': '1.125rem',   // 18px
        '13': '3.25rem',     // 52px
        '15': '3.75rem',     // 60px
        '18': '4.5rem',      // 72px
        '22': '5.5rem',      // 88px
        '26': '6.5rem',      // 104px
        '30': '7.5rem',      // 120px
        '84': '21rem',       // 336px
        '98': '24.5rem',     // 392px
        '100': '25rem',      // 400px
        '120': '30rem',      // 480px
      },
      borderRadius: {
        '4xl': '2rem',       // 32px
        '5xl': '2.5rem',     // 40px
      },
      fontSize: {
        'xxs': '0.625rem',   // 10px
        'tiny': '0.75rem',   // 12px
        '2.5xl': '1.75rem',  // 28px
        '4.5xl': '2.5rem',   // 40px
      },
      lineHeight: {
        'tighter': '1.1',
        'supertight': '1.05',
      },
      boxShadow: {
        'inner-lg': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.1)',
        'soft-xl': '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      transitionProperty: {
        'height': 'height',
        'spacing': 'margin, padding',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
      },
      minHeight: {
        '0': '0',
        'screen-50': '50vh',
        'screen-75': '75vh',
      },
      gridTemplateColumns: {
        'auto-fill-100': 'repeat(auto-fill, minmax(100px, 1fr))',
        'auto-fit-200': 'repeat(auto-fit, minmax(200px, 1fr))',
      },
      aspectRatio: {
        'portrait': '3 / 4',
        'ultrawide': '21 / 9',
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      const newUtilities = {
        '.safe-top': {
          paddingTop: 'env(safe-area-inset-top)',
        },
        '.safe-left': {
          paddingLeft: 'env(safe-area-inset-left)',
        },
        '.safe-right': {
          paddingRight: 'env(safe-area-inset-right)',
        },
        '.safe-bottom': {
          paddingBottom: 'env(safe-area-inset-bottom)',
        },
        '.flex-center': {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
        '.text-balance': {
          textWrap: 'balance',
        },
        '.scrollbar-hide': {
          'scrollbarWidth': 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        },
      };
      addUtilities(newUtilities);
    },
  ],
} 