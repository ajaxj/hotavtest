// {
//   "id": 1000,
//   "tid": 1,
//   "zh": "洛杉矶湖人",
//   "gb": "洛杉磯湖人",
//   "en": "Los Angeles Lakers",
//   "zhl": "",
//   "gbl": "",
//   "enl": "",
//   "icon": "",
//   "rank": "西2"
// },

interface TitanBsTeam {
  id: number
  tid: number
  zh: string
  gb: string
  en: string
  icon: string
  rank: string
}

interface TitanBsTeamPage {
  data: TitanBsTeam[]
  total: number
  page: number
  size: number
}

export type { TitanBsTeam, TitanBsTeamPage }
