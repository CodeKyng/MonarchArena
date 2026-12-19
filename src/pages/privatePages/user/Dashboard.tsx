import { workspaceValue } from "@/lib/workspace-value"
import { Opponents, useTournamentRosters } from "./Opponents"
import { playedTournaments } from "./data"
import { JoinNotifications, useJoinActivity } from "./Social"
import { playerSummary } from "./Players"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverTitle,
} from "@/components/ui/popover"
import { TournamentLink } from "@/components/TournamentLink"
import { runTransaction } from "@firebase/firestore"
import { database, documentAt, useDocument } from "@/lib/firestore"
import { TournamentPage } from "./Community"
import { useEffect, useState } from "react"
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useOutletContext,
  useNavigate,
} from "react-router"
import { Search, Bell, ChevronRight, X } from "lucide-react"
import { initial, season, type Player, type Edit } from "./data"

import { Directory } from "./Directory"
import { pages } from "./player-navigation"
import { PlayerSidebar, PlayerBottomNav } from "./PlayerSidebar"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import "./dashboard.css"
import { Overview } from "./OverviewPage"
import { Browse } from "./BrowsePage"
import { Matches } from "./MatchesPage"
import { Ranking } from "./RankingPage"
import { WalletPage } from "./WalletPage"
import { HostPage } from "./HostPage"
import { ProfilePage } from "./ProfilePage"
import { SupportPage } from "./SupportPage"
import { ProfileByTag } from "./ProfileByTag"
import { OtherProfile } from "./OtherProfile"
export default function Dashboard() {
  const uid = useOutletContext<string>()
  return <Workspace key={uid} uid={uid} />
}
function Workspace({ uid }: { uid: string }) {
  const key = "monarch.dashboard.v1." + uid
  const [legacy] = useState<Player>(() => {
    try {
      return { ...initial, ...JSON.parse(localStorage.getItem(key) || "{}") }
    } catch {
      return initial
    }
  })
  const path = "arenaPlayerWorkspaces/" + uid
  const remote = useDocument<Partial<Player>>(path)
  const p = { ...initial, ...(remote.value ?? legacy) }
  const opponents = useTournamentRosters(
    uid,
    remote.loading || remote.error ? [] : playedTournaments(p)
  )
  const activity = useJoinActivity()
  const seenKey = "monarch.activity.seen." + uid
  const [seen, setSeen] = useState(
    () => Number(localStorage.getItem(seenKey)) || 0
  )
  const newest = activity.entries[0]?.time ?? 0
  const hasNews = newest > seen
  const [message, notify] = useState(""),
    [q, setQ] = useState("")
  const nav = useNavigate(),
    loc = useLocation()
  useEffect(() => {
    if (!database) return
    const profile = documentAt("arenaPlayerProfiles/" + uid)
    void runTransaction(database, async (tx) => {
      const existing = await tx.get(profile)
      if (existing.data()?.rosterVersion === 1) return
      const workspace = await tx.get(documentAt(path))
      const player = { ...initial, ...(workspace.data() ?? legacy) }
      const entered = playedTournaments(player)
      const removedDemoEntry = entered.length !== player.joined.length
      player.joined = entered
      const summary = playerSummary(player)
      if (!workspace.exists()) tx.set(documentAt(path), player)
      else if (removedDemoEntry)
        tx.update(documentAt(path), { joined: entered })
      tx.set(profile, { ...summary, rosterVersion: 1 })
      for (const title of playedTournaments(player))
        tx.set(documentAt("arenaRosters/" + title + "/players/" + uid), summary)
    }).catch(() => notify("Player profile could not be shared."))
  }, [uid, path, legacy])
  const edit: Edit = async (changes) => {
    if (!database || remote.loading || remote.error) return false
    const ref = documentAt(path)
    return runTransaction(database, async (tx) => {
      const snapshot = await tx.get(ref)
      const latest = { ...initial, ...(snapshot.data() ?? legacy) }
      for (const field of Object.keys(changes) as (keyof Player)[]) {
        if (workspaceValue(latest[field]) !== workspaceValue(p[field]))
          throw Error("This record changed elsewhere. Review it and retry.")
      }
      const summary = playerSummary({ ...latest, ...changes })
      if (JSON.stringify(summary) !== JSON.stringify(playerSummary(latest))) {
        tx.set(documentAt("arenaPlayerProfiles/" + uid), {
          ...summary,
          rosterVersion: 1,
        })
        for (const title of playedTournaments({ ...latest, ...changes }))
          tx.set(
            documentAt("arenaRosters/" + title + "/players/" + uid),
            summary
          )
      }
      tx.set(ref, snapshot.exists() ? changes : { ...legacy, ...changes }, {
        merge: true,
      })
    }).then(() => true).catch((err) => {
      notify("Could not save: " + err.message)
      return false
    })
  }
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => notify(""), 5000)
    return () => clearTimeout(timer)
  }, [message])
  if (remote.loading || remote.error)
    return (
      <main role="status">{remote.error || "Loading your workspace…"}</main>
    )
  const props = { p, edit, notify }
  return (
    <Opponents.Provider value={opponents}>
      <TooltipProvider>
        <SidebarProvider
          className="db"
          defaultOpen={
            !document.cookie.split("; ").includes("sidebar_state=false")
          }
        >
          <PlayerSidebar />
          <main className="min-w-0 flex-1">
            <header className="db-bar">
              <SidebarTrigger />
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  nav("/dashboard/tournaments?q=" + encodeURIComponent(q))
                }}
              >
                <Search />
                <input
                  aria-label="Search tournaments"
                  placeholder="Search tournaments…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </form>
              <Popover
                onOpenChange={(open) => {
                  if (open) {
                    if (p.notices) edit({ notices: false })
                    if (hasNews) {
                      localStorage.setItem(seenKey, String(newest))
                      setSeen(newest)
                    }
                  }
                }}
              >
                <PopoverTrigger
                  aria-label={
                    p.notices || hasNews
                      ? "Notifications, unread updates"
                      : "Notifications"
                  }
                >
                  <Bell />
                  {(p.notices || hasNews) && <i />}
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  className="border border-[#594566] bg-[#211829] p-4 text-stone-100"
                >
                  <PopoverTitle>Announcements</PopoverTitle>
                  <p>{season}</p>
                  <JoinNotifications {...activity} />
                </PopoverContent>
              </Popover>
              <Link
                to="/dashboard/profile"
                className="db-avatar"
                aria-label="My profile"
              >
                {p.tag.slice(0, 2)}
              </Link>
            </header>
            <div className="db-content" key={loc.pathname}>
              <div className="db-crumb">
                Player dashboard <ChevronRight size={13} />
                {
                  pages.find(
                    ([s]) =>
                      loc.pathname.replace(/\/$/, "") ===
                      "/dashboard" + (s ? "/" + s : "")
                  )?.[1]
                }{" "}
                <span>Local preview</span>
              </div>
              <Routes>
                <Route index element={<Overview {...props} />} />
                <Route path="tournaments" element={<Browse {...props} />} />
                <Route path="matches" element={<Matches {...props} />} />
                <Route path="leaderboard" element={<Ranking tag={p.tag} />} />
                <Route path="wallet" element={<WalletPage {...props} />} />
                <Route path="community" element={<Directory />} />
                <Route
                  path="community/:seriesId"
                  element={<TournamentPage hosted={p.hosted} creator={p.tag} />}
                />
                <Route path="host" element={<HostPage {...props} />} />

                <Route path="gamer/:tag" element={<ProfileByTag />} />
                <Route path="players/:id" element={<OtherProfile />} />
                <Route path="profile" element={<ProfilePage {...props} />} />
                <Route path="support" element={<SupportPage {...props} />} />
                <Route
                  path="*"
                  element={<Navigate to="/dashboard" replace />}
                />
              </Routes>
            </div>
          </main>
          <PlayerBottomNav />
          {message && (
            <div className="db-toast" role="status">
              {message.startsWith("Registered for ") ? (
                <>
                  Registered for{" "}
                  <TournamentLink
                    name={message.slice("Registered for ".length)}
                  />
                </>
              ) : (
                message
              )}
              <button aria-label="Dismiss" onClick={() => notify("")}>
                <X size={14} />
              </button>
            </div>
          )}
        </SidebarProvider>
      </TooltipProvider>
    </Opponents.Provider>
  )
}
