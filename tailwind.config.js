/** @type {import('tailwindcss').Config} */
module.exports = {
  // Only the private pages use Tailwind. The public site is styled in src/app/globals.css.
  darkMode: 'class',
  content: [
    './src/app/admin/**/*.tsx',
    './src/app/visitors/**/*.tsx',
    './src/components/RichTextEditor.tsx',
    './src/components/StorageHelp.tsx',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font)'],
        mono: ['var(--font)'],
        display: ['var(--font)'],
      },
    },
  },
  plugins: [],
}
