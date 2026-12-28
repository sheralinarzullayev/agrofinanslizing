import type { Payload } from "payload";

/**
 * Bog‘dorchilik va agro xizmatlar bo‘limi olib tashlangan (2026-12): admin’da saqlangan sayt matnlaridagi
 * shu haqidagi jumlalar yangisiga almashtiriladi. Faqat standart (o‘zgartirilmagan) matn almashtiriladi —
 * admin’da qo‘lda tahrirlangan matnga tegilmaydi. Takror ishga tushsa hech narsa o‘zgarmaydi.
 * Chaqiriladi: seedSiteTexts (sayt ishga tushganda, qulf ostida).
 */
export async function fixRemovedAgroTexts(payload: Payload): Promise<void> {
  const T: Record<string, Record<string, unknown>> = {
    "uz": {
      "meta_newsDesc": [
        "“Agro Finans Lizing” AJ yangiliklari: kompaniya, elektromobillar, aksiyalar va agro yo‘nalish bo‘yicha xabarlar.",
        "“Agro Finans Lizing” AJ yangiliklari: kompaniya, elektromobillar va aksiyalar bo‘yicha xabarlar."
      ],
      "footer_about": [
        "“Agro Finans Lizing” AJ — 2006-yildan buyon faoliyat yuritayotgan lizing kompaniyasi: elektromobillar, texnika va uskunalar lizingi, bog‘dorchilik va agroeksport.",
        "“Agro Finans Lizing” AJ — 2006-yildan buyon faoliyat yuritayotgan lizing kompaniyasi: elektromobillar, texnika va uskunalar lizingi."
      ],
      "numbers_todo": [
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni, bog‘lar maydoni (ga)]",
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni]"
      ],
      "about_lead": [
        "“Agro Finans Lizing” aksiyadorlik jamiyati — 2006-yildan beri faoliyat yuritayotgan lizing kompaniyasi: elektromobillar, texnika va uskunalar lizingi, bog‘dorchilik va agroeksport.",
        "“Agro Finans Lizing” aksiyadorlik jamiyati — 2006-yildan beri faoliyat yuritayotgan lizing kompaniyasi: elektromobillar, texnika va uskunalar lizingi."
      ],
      "about_intro": [
        "Jamiyat 2006-yilda “Paxta Lizing” AJ sifatida tashkil etilgan va 2019-yilda “Agro Finans Lizing” AJ deb qayta nomlangan. Bugun biz jismoniy va yuridik shaxslarga elektromobillar va texnikani lizingga beramiz hamda qishloq xo‘jaligi loyihalarini amalga oshiramiz.",
        "Jamiyat 2006-yilda “Paxta Lizing” AJ sifatida tashkil etilgan va 2019-yilda “Agro Finans Lizing” AJ deb qayta nomlangan. Bugun biz jismoniy va yuridik shaxslarga elektromobillar va texnikani lizingga beramiz."
      ],
      "news_lead": [
        "Kompaniya, elektromobillar, aksiyalar va agro yo‘nalishi bo‘yicha xabarlar.",
        "Kompaniya, elektromobillar va aksiyalar bo‘yicha xabarlar."
      ],
      "about_activities_removed": [
        "Intensiv bog‘ va uzumzorlar barpo etib, tayyor holda sotish",
        "Tomchilatib va yomg‘irlatib sug‘orish tizimi bilan yer tayyorlash",
        "Meva-sabzavot yetishtirish, quritish va Rossiya hamda Yevropa Ittifoqi davlatlariga eksport",
        "Qishloq xo‘jaligi texnikasi va ehtiyot qismlar bilan ta’minlash"
      ],
      "glossary_d": [
        "Lizingga beriladigan mol-mulk: avtomobil, qishloq xo‘jaligi texnikasi, uskuna va boshqalar.",
        "Lizingga beriladigan mol-mulk: avtomobil, texnika, uskuna va boshqalar."
      ]
    },
    "oz": {
      "meta_newsDesc": [
        "“Agro Finans Lizing” АЖ янгиликлари: компания, электромобиллар, акциялар ва агро йўналиш бўйича хабарлар.",
        "“Agro Finans Lizing” АЖ янгиликлари: компания, электромобиллар ва акциялар бўйича хабарлар."
      ],
      "footer_about": [
        "«Agro Finans Lizing» АЖ — 2006 йилдан буён фаолият юритаётган лизинг компанияси: электромобиллар, техника ва ускуналар лизинги, боғдорчилик ва агроэкспорт.",
        "«Agro Finans Lizing» АЖ — 2006 йилдан буён фаолият юритаётган лизинг компанияси: электромобиллар, техника ва ускуналар лизинги."
      ],
      "numbers_todo": [
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni, bog‘lar maydoni (ga)]",
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni]"
      ],
      "about_lead": [
        "“Agro Finans Lizing” акциядорлик жамияти — 2006 йилдан бери фаолият юритаётган лизинг компанияси: электромобиллар, техника ва ускуналар лизинги, боғдорчилик ва агроэкспорт.",
        "“Agro Finans Lizing” акциядорлик жамияти — 2006 йилдан бери фаолият юритаётган лизинг компанияси: электромобиллар, техника ва ускуналар лизинги."
      ],
      "about_intro": [
        "Жамият 2006 йилда “Paxta Lizing” АЖ сифатида ташкил этилган ва 2019 йилда “Agro Finans Lizing” АЖ деб қайта номланган. Бугун биз жисмоний ва юридик шахсларга электромобиллар ва техникани лизингга берамиз ҳамда қишлоқ хўжалиги лойиҳаларини амалга оширамиз.",
        "Жамият 2006 йилда “Paxta Lizing” АЖ сифатида ташкил этилган ва 2019 йилда “Agro Finans Lizing” АЖ деб қайта номланган. Бугун биз жисмоний ва юридик шахсларга электромобиллар ва техникани лизингга берамиз."
      ],
      "news_lead": [
        "Компания, электромобиллар, акциялар ва агро йўналиши бўйича хабарлар.",
        "Компания, электромобиллар ва акциялар бўйича хабарлар."
      ],
      "about_activities_removed": [
        "Интенсив боғ ва узумзорлар барпо этиб, тайёр ҳолда сотиш",
        "Томчилатиб ва ёмғирлатиб суғориш тизими билан ер тайёрлаш",
        "Мева-сабзавот етиштириш, қуритиш ва Россия ҳамда Европа Иттифоқи давлатларига экспорт",
        "Қишлоқ хўжалиги техникаси ва эҳтиёт қисмлар билан таъминлаш"
      ],
      "glossary_d": [
        "Лизингга бериладиган мол-мулк: автомобил, қишлоқ хўжалиги техникаси, ускуна ва бошқалар.",
        "Лизингга бериладиган мол-мулк: автомобил, техника, ускуна ва бошқалар."
      ]
    },
    "ru": {
      "meta_newsDesc": [
        "Новости АО «Agro Finans Lizing»: компания, электромобили, акции и агронаправление.",
        "Новости АО «Agro Finans Lizing»: компания, электромобили и акции."
      ],
      "footer_about": [
        "АО «Agro Finans Lizing» — лизинговая компания, работающая с 2006 года: лизинг электромобилей, техники и оборудования, садоводство и агроэкспорт.",
        "АО «Agro Finans Lizing» — лизинговая компания, работающая с 2006 года: лизинг электромобилей, техники и оборудования."
      ],
      "numbers_todo": [
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni, bog‘lar maydoni (ga)]",
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni]"
      ],
      "about_lead": [
        "Акционерное общество «Agro Finans Lizing» — лизинговая компания, работающая с 2006 года: лизинг электромобилей, техники и оборудования, садоводство и агроэкспорт.",
        "Акционерное общество «Agro Finans Lizing» — лизинговая компания, работающая с 2006 года: лизинг электромобилей, техники и оборудования."
      ],
      "about_intro": [
        "Общество создано в 2006 году как АО «Paxta Lizing» и в 2019 году переименовано в АО «Agro Finans Lizing». Сегодня мы передаём в лизинг электромобили и технику физическим и юридическим лицам и реализуем сельскохозяйственные проекты.",
        "Общество создано в 2006 году как АО «Paxta Lizing» и в 2019 году переименовано в АО «Agro Finans Lizing». Сегодня мы передаём в лизинг электромобили и технику физическим и юридическим лицам."
      ],
      "news_lead": [
        "Новости компании, электромобили, акции и агронаправление.",
        "Новости компании, электромобили и акции."
      ],
      "about_activities_removed": [
        "Закладка интенсивных садов и виноградников и продажа их в готовом виде",
        "Подготовка земли с системами капельного и дождевального орошения",
        "Выращивание и сушка фруктов и овощей, экспорт в Россию и страны Европейского союза",
        "Поставка сельскохозяйственной техники и запасных частей"
      ],
      "glossary_d": [
        "Имущество, передаваемое в лизинг: автомобиль, сельскохозяйственная техника, оборудование и т. д.",
        "Имущество, передаваемое в лизинг: автомобиль, техника, оборудование и т. д."
      ]
    },
    "en": {
      "meta_newsDesc": [
        "Agro Finans Lizing JSC news: company updates, electric cars, special offers and agriculture.",
        "Agro Finans Lizing JSC news: company updates, electric cars and special offers."
      ],
      "footer_about": [
        "Agro Finans Lizing JSC has been operating since 2006: leasing of electric cars, machinery and equipment, horticulture and agricultural export.",
        "Agro Finans Lizing JSC has been operating since 2006: leasing of electric cars, machinery and equipment."
      ],
      "numbers_todo": [
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni, bog‘lar maydoni (ga)]",
        "[TO‘LDIRING: topshirilgan avtomobillar soni, mijozlar soni]"
      ],
      "about_lead": [
        "Agro Finans Lizing Joint-Stock Company is a leasing company operating since 2006: leasing of electric cars, machinery and equipment, horticulture and agricultural exports.",
        "Agro Finans Lizing Joint-Stock Company is a leasing company operating since 2006: leasing of electric cars, machinery and equipment."
      ],
      "about_intro": [
        "The company was founded in 2006 as Paxta Lizing JSC and renamed Agro Finans Lizing JSC in 2019. Today we lease electric cars and machinery to individuals and companies and run agricultural projects.",
        "The company was founded in 2006 as Paxta Lizing JSC and renamed Agro Finans Lizing JSC in 2019. Today we lease electric cars and machinery to individuals and companies."
      ],
      "news_lead": [
        "Company news, electric cars, special offers and agriculture.",
        "Company news, electric cars and special offers."
      ],
      "about_activities_removed": [
        "Planting intensive orchards and vineyards and selling them turnkey",
        "Land preparation with drip and sprinkler irrigation systems",
        "Growing and drying fruit and vegetables, exports to Russia and European Union countries",
        "Supply of farm machinery and spare parts"
      ],
      "glossary_d": [
        "The property provided under the lease: a car, agricultural machinery, equipment, etc.",
        "The property provided under the lease: a car, machinery, equipment, etc."
      ]
    }
  } as never
  type Tr = Record<string, string | null | undefined>
  const L = ["uz", "oz", "ru", "en"]
  const swap = (g: Tr | undefined, key: string) => {
    if (!g) return false
    let ch = false
    for (const l of L) { const [a, b] = T[l][key] as [string, string]; if (g[l] === a) { g[l] = b; ch = true } }
    return ch
  }
  const upd = async (slug: string, fn: (g: Record<string, any>) => boolean) => {
    const g = (await payload.findGlobal({ slug: slug as never, depth: 0, overrideAccess: true })) as Record<string, any>
    if (!g || !fn(g)) return
    const { id: _id, createdAt: _c, updatedAt: _u, globalType: _t, ...data } = g
    await payload.updateGlobal({ slug: slug as never, data: data as never, overrideAccess: true, context: { skipAutoOz: true, skipSiteTextsSync: true } })
  }
  await upd("texts-general", (g) => [swap(g.meta?.newsDesc, "meta_newsDesc"), swap(g.footer?.about, "footer_about")].some(Boolean))
  await upd("texts-home", (g) => swap(g.numbers?.todo, "numbers_todo"))
  await upd("texts-company", (g) => {
    const a = g.about ?? {}
    const r = [swap(a.lead, "about_lead"), swap(a.intro, "about_intro"), swap(g.news?.lead, "news_lead")]
    if (Array.isArray(a.activities)) {
      const n = a.activities.length
      a.activities = a.activities.filter((row: { v?: Tr }) => !L.some((l) => (T[l].about_activities_removed as string[]).includes(row?.v?.[l] ?? "\u0000")))
      r.push(a.activities.length !== n)
    }
    return r.some(Boolean)
  })
  await upd("texts-pages", (g) => {
    let ch = false
    for (const it of g.glossary?.items ?? []) for (const l of L) { const [a, b] = T[l].glossary_d as [string, string]; if (it?.d?.[l] === a) { it.d[l] = b; ch = true } }
    return ch
  })
}

/** Hujjatlar kutubxonasi qidiruvi endi PDF ichidan ham qidiradi (2026-12): standart yozuv yangilanadi, qo‘lda tahrirlangani qolmaydi. */
export async function fixDocSearchLabel(payload: Payload): Promise<void> {
  const T: Record<string, [string, string]> = {
    uz: ["Hujjat nomi bo‘yicha qidirish", "Hujjat nomi yoki PDF ichidagi matn bo‘yicha qidirish"],
    oz: ["Ҳужжат номи бўйича қидириш", "Ҳужжат номи ёки PDF ичидаги матн бўйича қидириш"],
    ru: ["Поиск по названию документа", "Поиск по названию или тексту внутри PDF"],
    en: ["Search by document title", "Search by title or text inside PDFs"],
  }
  const g = (await payload.findGlobal({ slug: "texts-shareholders" as never, depth: 0, overrideAccess: true })) as Record<string, any>
  const s = g?.sh?.search as Record<string, string | null> | undefined
  if (!s) return
  let ch = false
  for (const [l, [a, b]] of Object.entries(T)) if (s[l] === a) { s[l] = b; ch = true }
  if (!ch) return
  const { id: _id, createdAt: _c, updatedAt: _u, globalType: _t, ...data } = g
  await payload.updateGlobal({ slug: "texts-shareholders" as never, data: data as never, overrideAccess: true, context: { skipAutoOz: true, skipSiteTextsSync: true } })
}
