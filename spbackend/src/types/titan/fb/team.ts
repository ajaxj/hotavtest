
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