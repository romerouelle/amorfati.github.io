// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-03-01',
  devtools: { enabled: false },

  ssr: true,
  modules: ['@nuxtjs/tailwindcss'],

  app: {
    baseURL: '/amorfati.github.io/',
    head: {
      htmlAttrs: { lang: 'id' },
      title: 'AMORFATI: A Song of Tide and Amber',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        {
          name: 'description',
          content:
            'Server Minecraft Survival RPG Cross-Play: Java amorfati.raznar.net (1.21.11–26.4) & Bedrock amorfati.raznar.net Port 19132. ValhallaMMO, 64 MoreSwords & Wiki Resmi.'
        },
        { name: 'theme-color', content: '#070D17' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/amorfati.github.io/assets/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/amorfati.github.io/assets/img/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'preload',
          as: 'style',
          href: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap',
          onload: "this.onload=null;this.rel='stylesheet'"
        }
      ],
      noscript: [
        {
          innerHTML:
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap">'
        }
      ]
    }
  },

  runtimeConfig: {
    public: {
      leaderboardApiUrl: 'https://amorfati-leaderboard-api.romerouelle.workers.dev',
      galleryApiUrl: 'https://amorfati-gallery-api.romerouelle.workers.dev'
    }
  },

  tailwindcss: {
    cssPath: '~/src/assets/css/main.css',
    configPath: 'tailwind.config.ts'
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      failOnError: true,
      routes: [
        '/',
        '/guide',
        '/features',
        '/community',
        '/updates',
        '/about',
        '/leaderboard',
        '/gallery',
        '/admin',
        '/wiki',
        '/wiki/valhalla',
        '/wiki/datapacks',
        '/wiki/enchantments',
        '/wiki/mobs',
        '/wiki/armors',
        '/wiki/tool-trims',
        '/wiki/items',
        '/wiki/dungeons',
        '/wiki/adventure-guild'
      ]
    }
  },

  typescript: {
    strict: false,
    typeCheck: false
  }
})
