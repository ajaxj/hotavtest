// {
//   "id": 129,
//   "lid": 1,
//   "zh": "NBA",
//   "gb": "NBA",
//   "en": "",
//   "zhl": "",
//   "gbl": "",
//   "enl": "",
//   "icon": "",
//   "color": "#FF0000",
//   "country_id": 0,
//   "description": "",
//   "curyear": "2026",
//   "years": "",
//   "cup": 4,
//   "cupstate": 0
// },

import type { TitanBsCountry } from "@/types"


interface TitanBsLeague {
  id: number
  lid: number
  zh: string
  gb: string
  en: string
  zhl: string
  gbl: string
  enl: string
  icon: string
  color: string
  country_id: number
  country?: TitanBsCountry
  description: string
  curyear: string
  years: string
  cup: number,
  cupstate: number,
}

interface TitanBsLeaguePage {
  data: TitanBsLeague[]
  total: number
  page: number
  size: number
}

export type { TitanBsLeague, TitanBsLeaguePage }