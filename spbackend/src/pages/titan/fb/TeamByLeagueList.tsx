import { useLocation, useParams } from "react-router-dom"
import { TeamTable } from "@/components/titan/fb/TeamTable.tsx"

export default function TeamByLeagueList() {
  // 从路由 /titan/fb/teams/:leagueId 中取出联赛 lid
  const { leagueId } = useParams<{ leagueId: string }>()
  // 从路由 state 中取出联赛名称（LeagueTable 跳转时透传）
  const location = useLocation()
  const leagueName = (location.state as { leagueName?: string } | null)
    ?.leagueName

  return (
    <div>
      <TeamTable
        leagueId={leagueId ? Number(leagueId) : 0}
        leagueName={leagueName}
      />
    </div>
  )
}