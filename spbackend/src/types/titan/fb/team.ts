// http://127.0.0.1:42106/v1/titan_teams
// {
//   "id": 661,
//   "tid": 17,
//   "zh": "米德尔斯堡",
//   "gb": "米杜士堡",
//   "en": "",
//   "icon": "",
//   "pos": "1"
// },
interface TitanFbTeam {
  id: number
  tid: number
  zh: string
  gb: string
  en: string
  icon: string
  pos: string
}

interface TitanFbTeamPage{
  data: TitanFbTeam[]
  total: number
  page: number
  size: number
}


export type { TitanFbTeam, TitanFbTeamPage }