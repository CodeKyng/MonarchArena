import { useTournamentCatalog } from "@/lib/tournament-catalog"
import { standingsFor } from "@/lib/standings"
import type { Summary } from "../user/Players"
import { gameImage } from "@/lib/game-image"
import { AdminOverview } from "./AdminOverview"
import { AdminSidebar } from "./AdminSidebar"
import { AdminAccountMenu } from "./AdminAccountMenu"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { TournamentNames, NamedActivity } from "@/components/TournamentLink"
import { runTransaction } from "@firebase/firestore"
import { database, documentAt, useRecords, useDocument } from "@/lib/firestore"
import { useEffect, useState } from "react"
import { Link, Navigate, Route, Routes, useNavigate } from "react-router"
import { onIdTokenChanged } from "@firebase/auth"
import { auth } from "@/lib/firebase"
import { Bell, Search, ShieldCheck } from "lucide-react"
import { Dialog, type Prompt } from "./ui"
import { seed, type Change, type Store } from "./model"
import { ManageTournaments } from "./ManageTournaments"
import { workspaceValue } from "@/lib/workspace-value"
import { HostManagementPage } from "./HostManagementPage"
import { PlayersPage } from "./PlayersPage"
import { Payments, Reports, Settings } from "./Operations"
import LazyLoadingPage from "@/pages/publicPages/LazyLoadingPage"
import "./admin.css"

export default function Admin() {
  const [access, setAccess] = useState(auth ? "loading" : "login")
  useEffect(() => {
    if (!auth) return
    let generation = 0
    const unsub = onIdTokenChanged(auth, async (user) => {
      const n = ++generation
      if (!user) {
        setAccess("login")
        return
      }
      setAccess("loading")
      try {
        const { claims } = await user.getIdTokenResult()
        if (n === generation)
          setAccess(claims.superAdmin === true ? "allowed" : "denied")
      } catch {
        if (n === generation) setAccess("denied")
      }
    })
    return () => {
      generation++
      unsub()
    }
  }, [])
  if (access === "login") return <Navigate to="/login?continue=admin" replace />
  if (access === "loading") return <LazyLoadingPage />
  if (access === "denied")
    return (
      <main className="ad-gate">
        <h1>Super Admin access required</h1>
        <Link to="/">Return to MonarchArena</Link>
      </main>
    )
  return access === "allowed" ? <Workspace /> : null
}

function Workspace() {
  const [legacy] = useState<Store>(seed),
    [prompt, ask] = useState<Prompt | null>(null),
    [message, notify] = useState(""),
    [q, search] = useState("")
  const navigate = useNavigate()
  const path = "arenaAdmin/workspace"
  const remote = useDocument<Store>(path)
  const stored = remote.value ?? legacy
  const accounts = useRecords<{ email: string; joined: string }>(
    "arenaAccounts"
  )
  const profiles = useRecords<Summary>("arenaPlayerProfiles")
  const tickets = useRecords<{
    tag: string
    subject: string
    message: string
    date: string
  }>("arenaSupportTickets")
  const catalog = useTournamentCatalog()
  const wallets = useRecords<{
    tx: {
      date: string
      type: string
      event: string
      amount: number
      status: string
      method?: string
    }[]
  }>("arenaWallets")
  const moderation = useRecords<{
    status?: string
    hostStatus?: string
    reason?: string
  }>("arenaModeration")
  const verifiedPayments = Object.entries(wallets.records).flatMap(
    ([uid, wallet]) =>
      (wallet.tx ?? []).map((t, i) => ({
        ...t,
        id: uid + "-" + i,
        player: profiles.records[uid]?.tag ?? uid,
        method: t.method ?? "—",
      }))
  )
  const standings = standingsFor(catalog.tournaments)
  const s: Store = {
    ...stored,
    activity: stored.activity.filter(
      (msg) =>
        ![
          "Player LunaByte registered for CODM Tournament",
          "Player LunaByte registered for FC 26 Tournament",
          "Host Nova League created a new tournament",
          "Payout ₦20,000 approved",
        ].includes(msg)
    ),
    announcements: stored.announcements.filter(
      (a) => !(a.id === "a1" && a.title === "Season 2 starts Friday")
    ),
    users: Object.entries(profiles.records).map(([uid, profile]) => {
      const account = accounts.records[uid]
      const prior = stored.users.find((u) => u.uid === uid)
      const result = standings.find((r) => r.name === profile.tag)
      return {
        uid,
        tag: profile.tag,
        email: account?.email ?? "",
        joined: account?.joined ?? "",
        wallet: prior?.wallet ?? "",
        status: moderation.records[uid]?.status ?? prior?.status ?? "Active",
        reason: moderation.records[uid]?.reason ?? prior?.reason ?? "",
        rank: ["Rookie", "Adventurer", "Elder", "Monarch"][
          stored.xp.reduce(
            (tier, min, i) =>
              Math.max(
                0,
                (result?.points ?? 0) - (stored.rankOffsets?.[profile.tag] ?? 0)
              ) >= min
                ? i
                : tier,
            0
          )
        ],
        wins: result?.wins ?? 0,
        earned: result?.winnings ?? 0,
        event: profile.activity?.at(-1)?.title ?? "",
      }
    }),
    tournaments: catalog.tournaments
      .map<Store["tournaments"][number]>((e) => {
        const prior = stored.tournaments.find((t) => t.seriesId === e.id)
        return {
          ...prior,
          id: prior?.id ?? e.id,
          seriesId: e.id,
          name: e.title,
          game: e.game,
          host: e.creator,
          date: e.firstDate.slice(0, 10),
          players: e.filled,
          max: e.max,
          prize: e.prize,
          featured: prior?.featured ?? false,
          status:
            e.status === "Live Now"
              ? "Live"
              : e.status === "Past"
                ? "Completed"
                : "Upcoming",
        }
      })
      .concat(
        stored.tournaments.filter(
          (t) =>
            !/^T1[0-9]{2}$/.test(t.id) &&
            !catalog.tournaments.some((e) => e.id === t.seriesId)
        )
      ),
    hosts: [...new Set(catalog.tournaments.map((e) => e.creator))].map(
      (name) =>
        stored.hosts.find((h) => h.name === name) ?? {
          name,
          status: "Approved",
          rating: 0,
          earnings: 0,
          paid: 0,
        }
    ),
    reports: Object.entries(tickets.records)
      .map(
        ([id, t]) =>
          stored.reports.find((r) => r.id === id) ?? {
            id,
            reporter: t.tag,
            target: "Support",
            event: "",
            type: "Support ticket",
            description: t.subject + " — " + t.message,
            date: t.date,
            status: "Open",
            outcome: "",
            resolved: "",
          }
      )
      .concat(
        stored.reports.filter(
          (r) => !/^R-20[1-8]$/.test(r.id) && !tickets.records[r.id]
        )
      ),
    payments: verifiedPayments,
    admins: [
      {
        id: "self",
        name:
          auth?.currentUser?.displayName || auth?.currentUser?.email || "Admin",
        email: auth?.currentUser?.email ?? "",
        role: "Super Admin",
      },
    ],
  }
  const change = async (msg: string, apply: Parameters<Change>[1]) => {
    if (!database || remote.error || remote.loading) return false
    return runTransaction(database, async (tx) => {
      const ref = documentAt(path),
        snapshot = await tx.get(ref)
      const next = structuredClone(s)
      if (
        snapshot.exists() &&
        workspaceValue(snapshot.data()) !== workspaceValue(stored)
      )
        throw Error("Workspace changed. Review and retry.")
      apply(next)
      const uid = auth?.currentUser?.uid
      if (!uid) throw Error("Sign in to update tournaments.")
      for (const player of next.users) {
        const old = s.users.find((row) => row.uid === player.uid)
        if (old && old.rank !== player.rank && player.rank === "Rookie") {
          next.rankOffsets = {
            ...next.rankOffsets,
            [player.tag]:
              standings.find((r) => r.name === player.tag)?.points ?? 0,
          }
        }
        if (player.uid && old && old.status !== player.status)
          tx.set(
            documentAt("arenaModeration/" + player.uid),
            { status: player.status, reason: player.reason },
            { merge: true }
          )
      }
      for (const host of next.hosts) {
        if (
          s.hosts.find((row) => row.name === host.name)?.status === host.status
        )
          continue
        for (const owner of new Set(
          catalog.tournaments
            .filter((e) => e.creator === host.name)
            .map((e) => e.owner)
        ))
          tx.set(
            documentAt("arenaModeration/" + owner),
            { hostStatus: host.status },
            { merge: true }
          )
      }
      for (const t of next.tournaments) {
        const old = s.tournaments.find((row) => row.id === t.id)
        if (old?.seriesId && old.status !== t.status)
          tx.update(documentAt("arenaSeries/" + old.seriesId), {
            status: t.status === "Upcoming" ? "Published" : t.status,
          })
        if (!s.tournaments.some((existing) => existing.id === t.id)) {
          t.seriesId = uid + "_" + t.id
          tx.set(documentAt("arenaSeries/" + t.seriesId), {
            owner: uid,
            source: t.id,
            creator: t.host,
            ...(t.prizeFormat && { prizeFormat: t.prizeFormat }),
            title: t.name,
            game: t.game,
            mode: t.mode,
            format: t.format,
            fee: 0,
            max: t.max,
            status: "Published",
            bio: t.prize + " prize pool.",
            firstDate: t.date,
            avatar: "",
            prize: t.prize,
            cover: gameImage(t.game),
          })
        }
      }
      tx.set(
        documentAt("arenaPublic/platform"),
        {
          announcements: next.announcements,
          xp: next.xp,
          rankOffsets: next.rankOffsets ?? {},
          season: next.season,
          ...(next.season !== s.season && {
            seasonStart: new Date().toISOString(),
          }),
        },
        { merge: true }
      )
      next.activity.unshift(msg)
      tx.set(ref, { ...next, payments: [] })
      tx.set(documentAt("arenaPublic/featured"), {
        events: next.tournaments
          .filter((t) => t.featured)
          .map(({ id, name, game, prize, seriesId, host, date }) => ({
            id,
            name,
            game,
            prize,
            host,
            date,
            ...(seriesId ? { seriesId } : {}),
          })),
      })
    })
      .then(() => {
        notify(msg)
        return true
      })
      .catch((err) => {
        notify("Could not save: " + err.message)
        return false
      })
  }
  if (
    remote.loading ||
    accounts.loading ||
    profiles.loading ||
    tickets.loading ||
    wallets.loading ||
    moderation.loading ||
    catalog.loading
  )
    return <LazyLoadingPage />
  if (
    remote.error ||
    accounts.error ||
    profiles.error ||
    tickets.error ||
    wallets.error ||
    moderation.error ||
    catalog.error
  )
    return (
      <main role="alert" className="p-6">
        {remote.error ||
          accounts.error ||
          profiles.error ||
          tickets.error ||
          wallets.error ||
          moderation.error ||
          catalog.error}
      </main>
    )
  const props = { s, change, ask }
  const open = s.reports.filter((r) => r.status === "Open").length
  return (
    <TournamentNames.Provider value={s.tournaments}>
      <TooltipProvider>
        <SidebarProvider
          className="ad"
          defaultOpen={
            !document.cookie.split("; ").includes("sidebar_state=false")
          }
        >
          <AdminSidebar onLogoutError={notify} />
          <main className="min-w-0 flex-1">
            <header>
              <SidebarTrigger aria-label="Toggle admin navigation" />
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  navigate("/admin/tournaments?q=" + encodeURIComponent(q))
                }}
              >
                <Search />
                <input
                  aria-label="Search tournaments"
                  placeholder="Search tournaments or hosts…"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
              </form>

              <Link
                to="/admin/reports"
                className="ad-bell"
                aria-label={open + " open disputes"}
              >
                <Bell />
                <sup>{open}</sup>
              </Link>
              <AdminAccountMenu name={s.admins[0].name} notify={notify} />
            </header>
            <div className="ad-main">
              <div className="ad-path">
                <ShieldCheck /> Administration
              </div>
              {message && (
                <div role="status" className="ad-flash">
                  <NamedActivity text={message} />
                  <button
                    aria-label="Dismiss notification"
                    onClick={() => notify("")}
                  >
                    ×
                  </button>
                </div>
              )}
              <Routes>
                <Route index element={<AdminOverview {...props} />} />
                <Route
                  path="tournaments"
                  element={<ManageTournaments {...props} />}
                />
                <Route
                  path="players"
                  element={<PlayersPage s={s} change={change} />}
                />
                <Route
                  path="hosts"
                  element={<HostManagementPage s={s} change={change} />}
                />
                <Route path="payments" element={<Payments {...props} />} />
                <Route path="reports" element={<Reports {...props} />} />
                <Route path="settings" element={<Settings {...props} />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Routes>
            </div>
          </main>
          {prompt && (
            <Dialog
              key={prompt.title}
              prompt={prompt}
              close={() => ask(null)}
            />
          )}
        </SidebarProvider>
      </TooltipProvider>
    </TournamentNames.Provider>
  )
}
