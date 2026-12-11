import type { Config } from 'tailwindcss'
import { cbPreset } from '@crimson-bench/core/tailwind-preset'

// The Crimson Bench is the meta-brand. We consume the shared @crimson-bench/core
// preset as the canonical base (dark mode, fonts, animations, the `brand` color key)
// and set the brand VALUE to crimson — so cb-core components (CbNav/CbFooter/ui use
// `brand-*`) render in the portfolio's crimson identity without forking the package.
const crimson = {
  50: '#fff1f2',
  100: '#ffe4e6',
  200: '#fecdd3',
  300: '#fda4af',
  400: '#fb7185',
  500: '#f43f5e',
  600: '#B01C24',
  700: '#8A151C',
  800: '#9f1239',
  900: '#881337',
  950: '#4c0519',
  DEFAULT: '#B01C24',
}

const config: Config = {
  presets: [cbPreset as Partial<Config>],
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    // Scan the shared package so its `brand-*` / slate utility classes are generated.
    './node_modules/@crimson-bench/core/dist/**/*.{js,cjs}',
  ],
  theme: {
    extend: {
      colors: {
        crimson,
        brand: crimson, // mothership override: brand === crimson (cb-core default is blue)
      },
      fontFamily: {
        // Keep cb-core sans/mono from the preset; serif is the app's editorial accent.
        serif: ['Georgia', 'Times New Roman', 'serif'],
      },
    },
  },
  plugins: [],
}

export default config
