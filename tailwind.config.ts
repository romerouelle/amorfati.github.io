import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './app.vue',
    './components/**/*.{vue,js,ts}',
    './composables/**/*.{js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}'
  ],
  theme: {
    extend: {
      colors: {
        abyss: {
          DEFAULT: '#070D17',
          deep: '#070D17',
          navy: '#0E1B2B',
          card: '#0A121E',
          raised: '#132238'
        },
        amber: {
          gold: '#D4AF37',
          light: '#E6C27A',
          bright: '#FFF3C4',
          dark: '#9A7432'
        },
        tide: {
          deep: '#1D3A4F',
          slate: '#3B6E8C',
          mist: '#7EB6CC',
          teal: '#5C8EA6'
        },
        ivory: '#F4EFE6',
        mist: '#A9B7C6',
        muted: '#8A9BB0'
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace']
      }
    }
  }
}
