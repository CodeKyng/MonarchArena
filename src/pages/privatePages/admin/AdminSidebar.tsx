import { useSession } from "@/lib/session"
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
import {
  LayoutDashboard,
  Trophy,
  Users,
  Flag,
  Wallet,
  ShieldAlert,
  Settings as Gear,
  ShieldCheck,
} from "lucide-react"
const pages = [
  ["", "Admin Overview", LayoutDashboard],
  ["tournaments", "Tournaments", Trophy],
  ["players", "Players", Users],
  ["hosts", "Hosts", Flag],
  ["payments", "Payments", Wallet],
  ["reports", "Reports", ShieldAlert],
  ["settings", "Settings", Gear],
] as const

export function AdminSidebar() {
  const user = useSession()
  const identity = (user?.displayName || user?.email || "Admin") + " · Super Admin"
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
          <nav aria-label="Administration">
            <SidebarMenu className="gap-1">
              {pages.map(([path, label, Icon]) => {
                const to = "/admin" + (path ? "/" + path : "")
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
        <SidebarMenuButton
          tooltip={identity}
          aria-label={identity}
          render={<Link to="/dashboard/profile" />}
        >
          <ShieldCheck className="text-amber-400" />
          <span>{identity}</span>
        </SidebarMenuButton>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
