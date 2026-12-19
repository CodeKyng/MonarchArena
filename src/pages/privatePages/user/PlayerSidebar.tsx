import { usePlatformInfo } from "@/lib/standings"
import { Link, useLocation } from "react-router"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { Crown } from "lucide-react"
import { pages } from "./player-navigation"

export function PlayerSidebar() {
  const platform = usePlatformInfo()
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenuButton
          tooltip="MonarchArena home"
          aria-label="MonarchArena home"
          render={<Link to="/" />}
          className="font-bold"
        >
          <img src="/monarch-crest.png" alt="" className="size-5 shrink-0" />
          <span>MonarchArena</span>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav aria-label="Player dashboard">
            <SidebarMenu className="gap-1">
              {pages.map(([path, label, Icon]) => {
                const to = "/dashboard" + (path ? "/" + path : "")
                const active = pathname.replace(/\/$/, "") === to
                return (
                  <SidebarMenuItem key={label}>
                    <SidebarMenuButton
                      render={<Link to={to} />}
                      tooltip={label}
                      aria-label={label}
                      aria-current={active ? "page" : undefined}
                      isActive={active}
                      onClick={() => setOpenMobile(false)}
                    >
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 px-2 py-1 text-xs">
          <Crown className="size-4 shrink-0 text-amber-400" />
          <span className="group-data-[collapsible=icon]:hidden">
            Season {platform?.season ?? 1}
          </span>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

export function PlayerBottomNav() {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Quick navigation" className="player-bottom-nav md:hidden">
      {pages
        .filter(([path]) =>
          ["", "tournaments", "matches", "profile"].includes(path)
        )
        .map(([path, label, Icon]) => {
          const to = "/dashboard" + (path ? "/" + path : "")
          return (
            <Link
              key={label}
              to={to}
              aria-current={
                pathname.replace(/\/$/, "") === to ? "page" : undefined
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          )
        })}
    </nav>
  )
}
