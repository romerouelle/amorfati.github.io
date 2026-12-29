import serverDataId from '~/data/wiki/server-data.json'
import serverDataEn from '~/data/wiki/server-data.en.json'
import datapacksDb from '~/data/wiki/datapacks-db.json'
import enchantmentsDb from '~/data/wiki/enchantments-db.json'
import mobsDb from '~/data/wiki/mobs-db.json'
import armorsDb from '~/data/wiki/armors-db.json'

export function useWikiData() {
  const { lang } = useI18n()

  const serverData = computed<any>(() =>
    lang.value === 'en' ? serverDataEn : serverDataId
  )

  return {
    serverData,
    datapacksDb: datapacksDb as any,
    enchantmentsDb: enchantmentsDb as any,
    mobsDb: mobsDb as any,
    armorsDb: armorsDb as any
  }
}
