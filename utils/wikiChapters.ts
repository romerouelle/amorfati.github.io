export interface WikiChapterDef {
  id: string
  num: string
  icon: string
  labelKey: string
  members: string[]
}

export interface SidebarCatalogLink {
  id: string
  code: string
  icon: string
  labelKey: string
  to?: string
  sectionId?: string
  toneClass?: string
}

export const WIKI_CHAPTERS: WikiChapterDef[] = [
  {
    id: '01-start-guide',
    num: '01',
    icon: 'compass',
    labelKey: 'wiki.chapter01',
    members: ['01-getting-started', 'guidebook-v2']
  },
  {
    id: '02-progression-rpg',
    num: '02',
    icon: 'shield',
    labelKey: 'wiki.chapter02',
    members: ['02-player-progression', '14-valhallammo', '15-valhallatrinkets']
  },
  {
    id: '03-combat-pvp',
    num: '03',
    icon: 'sword',
    labelKey: 'wiki.chapter03',
    members: ['03-combat-equipment', '13-custom-content', '16-pvp-arena']
  },
  {
    id: '04-dungeon-boss',
    num: '04',
    icon: 'skull',
    labelKey: 'wiki.chapter04',
    members: ['07-dungeon-boss']
  },
  {
    id: '05-economy-quests',
    num: '05',
    icon: 'coins',
    labelKey: 'wiki.chapter05',
    members: ['05-economy', '04-gacha-crates', '06-quest-battlepass', '08-farming-gathering']
  },
  {
    id: '06-social-voice',
    num: '06',
    icon: 'users',
    labelKey: 'wiki.chapter06',
    members: ['09-social-community', '17-voice-chat']
  },
  {
    id: '07-commands-help',
    num: '07',
    icon: 'terminal',
    labelKey: 'wiki.chapter07',
    members: ['10-commands-permissions', '11-troubleshooting', '12-updates-patch-notes']
  }
]

export const SIDEBAR_CATALOG_LINKS: SidebarCatalogLink[] = [
  {
    id: 'valhalla',
    code: 'VH',
    icon: 'shield',
    labelKey: 'wiki.extraValhallaLabel',
    to: '/wiki/valhalla',
    toneClass: 'text-amber-light'
  },
  {
    id: 'mobs',
    code: 'MB',
    icon: 'skull',
    labelKey: 'wiki.extraMobsLabel',
    to: '/wiki/mobs',
    toneClass: 'text-tide-mist'
  },
  {
    id: 'dungeons-datapacks',
    code: 'DG',
    icon: 'compass',
    labelKey: 'wiki.extraDungeonsDatapacksLabel',
    to: '/wiki/dungeons',
    toneClass: 'text-tide-mist'
  },
  {
    id: 'adventure-guild',
    code: 'AG',
    icon: 'shield',
    labelKey: 'wiki.extraAgLabel',
    to: '/wiki/adventure-guild',
    toneClass: 'text-amber-light'
  },
  {
    id: 'equipment',
    code: 'EQ',
    icon: 'sword',
    labelKey: 'wiki.extraEquipmentLabel',
    to: '/wiki/items',
    toneClass: 'text-amber-light'
  },
  {
    id: 'enchantments',
    code: 'EN',
    icon: 'sparkles',
    labelKey: 'wiki.extraEncLabel',
    to: '/wiki/enchantments',
    toneClass: 'text-amber-light'
  },
  {
    id: 'resourcepack',
    code: 'RP',
    icon: 'download',
    labelKey: 'wiki.extraRpLabel',
    sectionId: 'downloads-resourcepack',
    toneClass: 'text-amber-light/90'
  }
]

const MEMBER_TO_CHAPTER = new Map<string, WikiChapterDef>()
for (const chapter of WIKI_CHAPTERS) {
  for (const member of chapter.members) {
    MEMBER_TO_CHAPTER.set(member, chapter)
  }
}

export function getChapterForSection(sectionId: string): WikiChapterDef | null {
  if (!sectionId) return null
  const byMember = MEMBER_TO_CHAPTER.get(sectionId)
  if (byMember) return byMember
  return WIKI_CHAPTERS.find((c) => c.id === sectionId) || null
}

export function resolveWikiChapterTarget(rawId?: string | null): string | null {
  const clean = String(rawId || '').replace(/^#/, '').trim()
  if (!clean) return null
  if (clean === 'downloads-resourcepack') return 'downloads-resourcepack'
  if (MEMBER_TO_CHAPTER.has(clean)) return clean
  const chapter = WIKI_CHAPTERS.find((c) => c.id === clean)
  if (chapter) return chapter.members[0] || null
  return null
}

export const CATALOG_TAB_GROUPS = {
  'dungeons-datapacks': [
    { to: '/wiki/dungeons', code: 'DG', labelKey: 'wiki.tabDungeons' },
    { to: '/wiki/adventure-guild', code: 'AG', labelKey: 'wiki.tabAdventureGuild' },
    { to: '/wiki/datapacks', code: 'DP', labelKey: 'wiki.tabDatapacks' }
  ],
  equipment: [
    { to: '/wiki/items', code: 'IT', labelKey: 'wiki.tabItems' },
    { to: '/wiki/armors', code: 'AR', labelKey: 'wiki.tabArmors' },
    { to: '/wiki/tool-trims', code: 'TT', labelKey: 'wiki.tabToolTrims' }
  ]
} as const
