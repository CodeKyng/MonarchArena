import { useTournamentCatalog } from "@/lib/tournament-catalog"
import { useSession } from "@/lib/session"
import { usePlatformInfo } from "@/lib/standings"
import { useApprovedEntries } from "./use-approved-entries"
import { PlayerAccountMenu } from "./PlayerAccountMenu"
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
import { TournamentNames, TournamentLink } from "@/components/TournamentLink"
import { runTransaction, setDoc } from "@firebase/firestore"
import { database, documentAt, useDocument } from "@/lib/firestore"
import { TournamentPage } from "./Community"
import { useEffect, useState } from "react"
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useOutletContext,
  useNavigate,
} from "react-router"
import { Search, Bell, ChevronRight, X } from "lucide-react"
import { initial, type Player, type Edit } from "./data"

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
function readPlayer(base: Player, saved?: Partial<Player> | null): Player {
  const player = { ...base, ...saved }
  // Older accounts were initialized with this starter draft and biography.
  const hosted = player.hosted.filter(
    (h) =>
      !(
        h.id === "guild" &&
        h.status === "Draft" &&
        ["Guild Chess Open", "Guild Duel Open"].includes(h.title)
      )
  )
  const starterBio = player.bio === "FC competitor and weekend tournament host."
  const tag = starterBio && player.tag === "CodeKyng" ? base.tag : player.tag
  return { ...player, tag, hosted, bio: starterBio ? "" : player.bio }
}
export default function Dashboard() {
  const uid = useOutletContext<string>()
  return <Workspace key={uid} uid={uid} />
}
function Workspace({ uid }: { uid: string }) {
  const [message, notify] = useState(""),
    [q, setQ] = useState("")
  const user = useSession()
  const catalog = useTournamentCatalog()
  const platform = usePlatformInfo()
  const identity =
    user?.displayName || user?.email?.split("@")[0] || uid.slice(0, 8)
  const key = "monarch.dashboard.v1." + uid
  const [legacy] = useState<Player>(() => {
    try {
      return {
        ...initial,
        tag: identity,
        ...JSON.parse(localStorage.getItem(key) || "{}"),
      }
    } catch {
      return { ...initial, tag: identity }
    }
  })
  useEffect(() => {
    if (!user) return
    void setDoc(documentAt("arenaAccounts/" + uid), {
      uid,
      email: user.email ?? "",
      joined: new Date(
        user.metadata.creationTime ?? Date.now()
      ).toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" }),
    }).catch(() => notify("Could not synchronize account details."))
  }, [uid, user])
  const path = "arenaPlayerWorkspaces/" + uid
  const remote = useDocument<Partial<Player>>(path)
  const p = readPlayer(legacy, remote.value)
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
  useApprovedEntries(uid, notify)
  const nav = useNavigate(),
    loc = useLocation()
  useEffect(() => {
    if (!database) return
    const profile = documentAt("arenaPlayerProfiles/" + uid)
    void runTransaction(database, async (tx) => {
      const existing = await tx.get(profile)
      const workspace = await tx.get(documentAt(path))
      const raw = workspace.data()
      const player = readPlayer(legacy, raw)
      const refresh =
        !raw ||
        raw.bio !== player.bio ||
        raw.tag !== player.tag ||
        raw.hosted?.length !== player.hosted.length
      if (existing.data()?.rosterVersion === 1 && !refresh) return
      const entered = playedTournaments(player)
      const removedDemoEntry = entered.length !== player.joined.length
      player.joined = entered
      const summary = playerSummary(player)
      if (!workspace.exists()) tx.set(documentAt(path), player)
      else if (removedDemoEntry || refresh)
        tx.update(documentAt(path), {
          joined: entered,
          tag: player.tag,
          bio: player.bio,
          hosted: player.hosted,
        })
      tx.set(profile, { ...summary, rosterVersion: 1 })
      for (const title of playedTournaments(player))
        tx.set(documentAt("arenaRosters/" + title + "/players/" + uid), summary)
    }).catch(() => notify("Player profile could not be shared."))
  }, [uid, path, legacy])
  const edit: Edit = async (changes, seriesId) => {
    if (!database || remote.loading || remote.error) return false
    const ref = documentAt(path)
    return runTransaction(database, async (tx) => {
      const snapshot = await tx.get(ref)
      const latest = readPlayer(legacy, snapshot.data())
      for (const field of Object.keys(changes) as (keyof Player)[]) {
        if (workspaceValue(latest[field]) !== workspaceValue(p[field]))
          throw Error("This record changed elsewhere. Review it and retry.")
      }
      const publishedUpdates = await Promise.all(
        (changes.hosted ?? [])
          .filter((host) =>
            latest.hosted.some(
              (old) =>
                old.id === host.id &&
                (old.status !== host.status ||
                  old.winner !== host.winner ||
                  workspaceValue(old.rounds) !== workspaceValue(host.rounds))
            )
          )
          .map(async (host) => {
            const series = await tx.get(
              documentAt("arenaSeries/" + uid + "_" + host.id)
            )
            return { series, host }
          })
      )
      if (seriesId) {
        const entry = await tx.get(
          documentAt("arenaSeries/" + seriesId + "/registrations/" + uid)
        )
        const approval = entry.data()
        if (
          approval?.status !== "approved" ||
          !changes.joined?.includes(approval.title) ||
          latest.joined.includes(approval.title) ||
          approval.fee !== 0
        )
          throw Error("An approved join request is required.")
      }
      for (const { series, host } of publishedUpdates) {
        if (series.exists())
          tx.update(series.ref, {
            status: host.status,
            max: host.max,
            fee: host.fee,
            prize: host.prize,
            rounds: host.rounds ?? [],
            winner: host.winner,
            placements: host.placements ?? [],
          })
      }
      if (
        latest.hosted.some((h) => h.status !== "Draft") &&
        (changes.bio !== undefined || changes.tag !== undefined)
      )
        tx.set(documentAt("arenaHostProfiles/" + uid), {
          tag: changes.tag ?? latest.tag,
          bio: changes.bio ?? latest.bio,
        })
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
      tx.set(
        ref,
        {
          ...(snapshot.exists() ? {} : legacy),
          ...changes,
          ...(seriesId && { lastAdmission: seriesId }),
        },
        {
          merge: true,
        }
      )
    })
      .then(() => true)
      .catch((err) => {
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
    <TournamentNames.Provider
      value={catalog.tournaments.map((e) => ({
        id: e.id,
        seriesId: e.id,
        name: e.title,
        game: e.game,
        prize: e.prize,
      }))}
    >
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
                    {platform?.announcements
                      ?.filter((a) => a.target !== "Hosts")
                      .map((a) => (
                        <p key={a.id}>
                          {a.title} · {a.message}
                        </p>
                      ))}
                    <JoinNotifications {...activity} />
                  </PopoverContent>
                </Popover>
                <PlayerAccountMenu tag={p.tag} notify={notify} />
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
                    element={<TournamentPage {...props} />}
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
    </TournamentNames.Provider>
  )
}
