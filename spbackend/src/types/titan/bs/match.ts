// {
//   "id": 544,
//   "mid": 730678,
//   "match_time": "2026-12-20T23:30:00+08:00",
//   "league_id": 15,




//   "status": 0,
//   "remaintime": "",
//   "home_score": 0,
//   "away_score": 0,
//   "home_one": 0,
//   "away_one": 0,
//   "home_two": 0,
//   "away_two": 0,
//   "home_three": 0,
//   "away_three": 0,
//   "home_four": 0,
//   "away_four": 0,
//   "home_score_half": 0,
//   "away_score_half": 0,
//   "add_count": 0,
//   "home_add_one": 0,
//   "away_add_one": 0,
//   "home_add_two": 0,
//   "away_add_two": 0,
//   "home_add_three": 0,
//   "away_add_three": 0,
//   "goal_win": 0,
//   "home_win": "",
//   "away_win": "",
//   "is_neutral": 0,
//   "is_live": 0,
//   "jc_no": "",
//   "wl": 0,
//   "hwl": 0,
//   "have_video": 1
// },

import type { TitanBsCountry, TitanBsLeague, TitanBsTeam } from "@/types"

interface TitanBsMatch {
  id: number
  mid: number
  match_time: string
  league_id: number
  league?: TitanBsLeague
  home_id: number
  home_team?: TitanBsTeam
  away_id: number
  away_team?: TitanBsTeam
  country_id: number
  country?: TitanBsCountry
  status: number
  remaintime: string
  home_score: number
  away_score: number
  home_one: number
  away_one: number
  home_two: number
  away_two: number
  home_three: number
  away_three: number
  home_four: number
  away_four: number
  home_score_half: number
  away_score_half: number
  add_count: number
  home_add_one: number
  away_add_one: number
  home_add_two: number
  away_add_two: number
  home_add_three: number
  away_add_three: number
  goal_win: number
  home_win: string
  away_win: string
  is_neutral: number
  is_live: number
  jc_no: string
  wl: number
  hwl: number
  have_video: number
}

interface TitanBsMatchPage {
  data: TitanBsMatch[]
  total: number
  page: number
  size: number
}

export type { TitanBsMatch, TitanBsMatchPage }
