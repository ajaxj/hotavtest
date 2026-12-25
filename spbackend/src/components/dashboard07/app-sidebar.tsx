"use client"

import * as React from "react"
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
} from "lucide-react"

import { NavMain } from "@/components/dashboard07/nav-main"
import { NavProjects } from "@/components/dashboard07/nav-projects"
import { NavUser } from "@/components/dashboard07/nav-user"
import { TeamSwitcher } from "@/components/dashboard07/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Playground",
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "Dashboard",
          url: "/",
        },
        {
          title: "about",
          url: "/about",
        },
        {
          title: "Settings",
          url: "#",
        },
      ],
    },
    {
      title: "系统",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "任务列表",
          url: "/sys/task-list",
        },
        {
          title:"日志",
          url: "/sys/log-info-list",
        },
        {
          title: "FetchSite列表",
          url: "/sys/fetch-site-list",
        },

      ],
    },

    {
      title: "NowScore Football",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "国家列表",
          url: "/ns/fb/country-list",
        },
        {
          title: "联赛列表",
          url: "/ns/fb/league-list",
        },
        {
          title: "Team列表",
          url: "/ns/fb/team-list",
        },
        {
          title: "比赛列表",
          url: "/ns/fb/match-list",
        },

      ],
    },
    {
      title: "Titan Football",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "国家列表",
          url: "/titan/fb/country-list",
        },
        {
          title: "联赛列表",
          url: "/titan/fb/league-list",
        },
        {
          title: "Team列表",
          url: "/titan/fb/team-list",
        },
        {
          title: "比赛列表",
          url: "/titan/fb/match-list",
        },

      ],
    },
    {
      title: "NowScore Basketball",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "国家列表",
          url: "/ns/bs/country-list",
        },
        {
          title: "联赛列表",
          url: "/ns/bs/league-list",
        },
        {
          title: "Team列表",
          url: "/ns/bs/team-list",
        },
      ],
    },
    {
      title: "Titan Basketball",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "国家列表",
          url: "/titan/bs/country-list",
        },
        {
          title: "联赛列表",
          url: "/titan/bs/league-list",
        },
        {
          title: "Team列表",
          url: "/titan/bs/team-list",
        },
        {
          title: "比赛列表",
          url: "/titan/bs/match-list",
        }
      ],
    },
    {
      title: "文章",
      url: "#",
      icon: BookOpen,
      items: [
        {
          title: "文章列表",
          url: "/article/article-list",
        },
        {
          title: "分类列表",
          url: "/article/category-list",
        },
        {
          title: "更新文章",
          url: "#",
        },
        {
          title: "删除文章",
          url: "#",
        },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "#",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}