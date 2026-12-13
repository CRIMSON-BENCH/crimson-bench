import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FlatCompat } from '@eslint/eslintrc'

// ESLint 9 flat config. The legacy .eslintrc.json could not be loaded by ESLint 9 during
// `next build`; this restores a working lint gate via FlatCompat around next/core-web-vitals.
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) })

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'scripts/**',
      'tests/**',
      'vitest.config.ts',
      'eslint.config.mjs',
      // Multi-MB generated data modules — linting them is slow and pointless.
      'src/lib/digital-products.ts',
      'src/lib/blog.ts',
      'src/lib/glossary.ts',
      'src/lib/pro-tools.ts',
    ],
  },
  ...compat.extends('next/core-web-vitals'),
  {
    rules: {
      '@next/next/no-html-link-for-pages': 'off',
      'react/no-unescaped-entities': 'off',
    },
  },
]

export default config
