import { defineConfig } from 'windicss/helpers'

export default defineConfig({
  extract: {
    include: ['src/**/*.{jsx,tsx,html}'],
    exclude: ['node_modules', '.git'],
  },
})
