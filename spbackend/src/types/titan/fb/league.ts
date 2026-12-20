
import type { TitanFbCountry } from "@/types"

interface TitanFbLeague {
  id: number
  lid: number
  ord: number
  zh: string
  gb: string
  en: string
  zhl: string
  gbl: string
  enl: string
  icon: string
  color: string
  country_id: number
  country?: TitanFbCountry
  content: string
  cup: number
  subcup: number
  curyear: string
  years: string
}

interface TitanFbLeaguePage {
  data: TitanFbLeague[]
  total: number
  page: number
  size: number
}


export type { TitanFbLeague, TitanFbLeaguePage }
