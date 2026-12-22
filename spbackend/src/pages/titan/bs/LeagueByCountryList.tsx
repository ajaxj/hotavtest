import { useLocation, useParams } from "react-router-dom"
import { LeagueTable } from "@/components/titan/bs/LeagueTable.tsx"

export default function LeagueByCountryList() {
  // 从路由 /titan/bs/leagues/:countryId 中取出国家 ID
  const { countryId } = useParams<{ countryId: string }>()
  // 从路由 state 中取出国家名称（CountryTable 跳转时透传）
  const location = useLocation()
  const countryName = (location.state as { countryName?: string } | null)
    ?.countryName

  return (
    <div>
      <LeagueTable
        countryId={countryId ? Number(countryId) : 0}
        countryName={countryName}
      />
    </div>
  )
}