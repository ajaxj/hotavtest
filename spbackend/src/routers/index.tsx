import { createBrowserRouter } from "react-router-dom"
import App from "@/App.tsx"
import About from "@/pages/About.tsx"
import NotFound from "@/pages/NotFound.tsx"
import { Login } from "@/pages/Login.tsx"
import Layout from "@/layouts/default.tsx"
// import { ProtectedRoute } from "@/components/ProtectedRoute"
import TaskList from "@/pages/sys/TaskList.tsx"
import LogInfoList from "@/pages/sys/LogInfoList.tsx"
import TitanLeagueList from "@/pages/titan/fb/LeagueList.tsx"
import NsLeagueList from "@/pages/ns/fb/LeagueList.tsx"
import TeamList from "@/pages/titan/fb/TeamList.tsx"
import MatchList from "@/pages/titan/fb/MatchList.tsx"
import CountryList from "@/pages/ns/fb/CountryList.tsx"
import FbLeagueByCountryList from "@/pages/ns/fb/LeagueByCountryList.tsx"
import FbTeamByLeagueList from "@/pages/ns/fb/TeamByLeagueList.tsx"
import BsCountryList from "@/pages/ns/bs/CountryList.tsx"
import BsLeagueList from "@/pages/ns/bs/LeagueList.tsx"
import BsLeagueByCountryList from "@/pages/ns/bs/LeagueByCountryList.tsx"
import BsTeamList from "@/pages/ns/bs/TeamList.tsx"
import BsTeamByLeagueList from "@/pages/ns/bs/TeamByLeagueList.tsx"
import ArticleList from "@/pages/article/ArticleList.tsx"
import CategoryList from "@/pages/article/CategoryList.tsx"
import FetchSiteList from "@/pages/sys/FetchSiteList.tsx"

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          // <ProtectedRoute>
          <App />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/about",
        element: (
          // <ProtectedRoute>
          <About />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/article/article-list",
        element: (
          // <ProtectedRoute>
          <ArticleList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/article/category-list",
        element: (
          // <ProtectedRoute>
          <CategoryList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/sys/task-list",
        element: (
          // <ProtectedRoute>
          <TaskList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/sys/log-info-list",
        element: (
          // <ProtectedRoute>
          <LogInfoList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/sys/fetch-site-list",
        element: (
          // <ProtectedRoute>
          <FetchSiteList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/titan/fb/league-list",
        element: (
          // <ProtectedRoute>
          <TitanLeagueList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/titan/fb/team-list",
        element: (
          // <ProtectedRoute>
          <TeamList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/titan/fb/match-list",
        element: (
          // <ProtectedRoute>
          <MatchList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/ns/fb/country-list",
        element: (
          // <ProtectedRoute>
          <CountryList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/ns/fb/league-list",
        element: (
          // <ProtectedRoute>
          <NsLeagueList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/ns/fb/team-list",
        element: (
          // <ProtectedRoute>
          <TeamList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/ns/fb/match-list",
        element: (
          // <ProtectedRoute>
          <MatchList />
          // </ProtectedRoute>
        ),
      },
      {
        // 按国家筛选联赛列表：路由参数 countryId 透传给 LeagueTable 作为过滤条件
        path: "/ns/fb/leagues/:countryId",
        element: (
          // <ProtectedRoute>
          <FbLeagueByCountryList />
          // </ProtectedRoute>
        ),
      },
      {
        // 按联赛筛选球队列表：路由参数 leagueId（联赛 lid）透传给 TeamTable 作为过滤条件
        path: "/ns/fb/teams/:leagueId",
        element: (
          // <ProtectedRoute>
          <FbTeamByLeagueList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/ns/bs/country-list",
        element: (
          // <ProtectedRoute>
          <BsCountryList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/ns/bs/league-list",
        element: (
          // <ProtectedRoute>
          <BsLeagueList />
          // </ProtectedRoute>
        ),
      },
      {
        // 按国家筛选联赛列表：路由参数 countryId 透传给 LeagueTable 作为过滤条件
        path: "/ns/bs/leagues/:countryId",
        element: (
          // <ProtectedRoute>
          <BsLeagueByCountryList />
          // </ProtectedRoute>
        ),
      },
      {
        // 按联赛筛选球队列表：路由参数 leagueId（联赛 lid）透传给 TeamTable 作为过滤条件
        path: "/ns/bs/teams/:leagueId",
        element: (
          // <ProtectedRoute>
          <BsTeamByLeagueList />
          // </ProtectedRoute>
        ),
      },
      {
        path: "/ns/bs/team-list",
        element: (
          // <ProtectedRoute>
          <BsTeamList />
          // </ProtectedRoute>
        ),
      },
    ],
  },
  { path: "*", element: <NotFound /> },
])