interface TitanBsCountry {
  id: number
  cid: number
  zh: string
  gb: string
  en: string
  icon: string
  tag: number
}

interface TitanBsCountryPage {
  data: TitanBsCountry[]
  total: number
  page: number
  size: number
}

export type { TitanBsCountry, TitanBsCountryPage }
