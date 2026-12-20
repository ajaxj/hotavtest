interface TitanFbCountry {
  id: number
  cid: number
  zh: string
  gb: string
  en: string
  icon: string
  tag: number
}

interface TitanFbCountryPage {
  data: TitanFbCountry[]
  total: number
  page: number
  size: number
}

export type { TitanFbCountry, TitanFbCountryPage }
