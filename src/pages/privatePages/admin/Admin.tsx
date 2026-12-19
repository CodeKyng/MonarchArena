import { AdminOverview } from "./AdminOverview"
import { AdminSidebar } from "./AdminSidebar"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { TournamentNames, NamedActivity } from "@/components/TournamentLink"
import { runTransaction } from "@firebase/firestore"
import { database, documentAt, useDocument } from "@/lib/firestore"
import { useEffect, useState } from "react"
import { Link, Navigate, Route, Routes, useNavigate } from "react-router"
import { onIdTokenChanged } from "@firebase/auth"
import { auth } from "@/lib/firebase"
import { Bell, Search, ShieldCheck } from "lucide-react"
import { Dialog, type Prompt } from "./ui"
import { key, seed, type Change, type Store } from "./model"
import { ManageTournaments } from "./ManageTournaments"
import { workspaceValue } from "@/lib/workspace-value"
import { HostManagementPage } from "./HostManagementPage"
import { PlayersPage } from "./PlayersPage"
import { Payments, Reports, Settings } from "./Operations"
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
  if (access === "denied" || access === "loading")
    return (
      <main className="ad-gate">
        <h1>
          {access === "loading"
            ? "Checking admin access…"
            : "Super Admin access required"}
        </h1>
        <Link to="/dashboard">Player dashboard</Link>
      </main>
    )
  return access === "allowed" ? <Workspace /> : null
}
function Workspace() {
  const [legacy] = useState<Store>(() => {
      try {
        return JSON.parse(localStorage.getItem(key) || "null") ?? seed()
      } catch {
        return seed()
      }
    }),
    [prompt, ask] = useState<Prompt | null>(null),
    [message, notify] = useState(""),
    [q, search] = useState("")
  const navigate = useNavigate()
  const path = "arenaAdmin/workspace"
  const remote = useDocument<Store>(path)
  const s = remote.value ?? legacy
  const change = async (msg: string, apply: Parameters<Change>[1]) => {
    if (!database || remote.error || remote.loading) return false
    return runTransaction(database, async (tx) => {
      const ref = documentAt(path),
        snapshot = await tx.get(ref)
      const next = structuredClone((snapshot.data() as Store) ?? legacy)
      if (snapshot.exists() && workspaceValue(next) !== workspaceValue(s))
        throw Error("Workspace changed. Review and retry.")
      apply(next)
      const uid = auth?.currentUser?.uid
      if (!uid) throw Error("Sign in to update tournaments.")
      for (const t of next.tournaments) {
        if (!s.tournaments.some((existing) => existing.id === t.id)) {
          t.seriesId = uid + "_" + t.id
          tx.set(documentAt("arenaSeries/" + t.seriesId), {
            owner: uid,
            source: t.id,
            creator: t.host,
            ...(t.prizeFormat && {prizeFormat:t.prizeFormat}),
            title: t.name,
            game: t.game,
            bio: t.prize + " prize pool.",
            firstDate: t.date,
            avatar: "",
            cover: "",
          })
        }
      }
      next.activity.unshift(msg)
      tx.set(ref, next)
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
      .then(() => {notify(msg); return true})
      .catch((err) => {notify("Could not save: " + err.message); return false})
  }
  if (remote.loading || remote.error)
    return (
      <main role="status">{remote.error || "Loading administration…"}</main>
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
          <AdminSidebar />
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
              <span className="ad-mode">Local admin preview</span>
              <Link
                to="/admin/reports"
                className="ad-bell"
                aria-label={open + " open disputes"}
              >
                <Bell />
                <sup>{open}</sup>
              </Link>
              <span className="ad-person">
                <i>CK</i>
              </span>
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
                <Route path="players" element={<PlayersPage s={s} change={change} />} />
                <Route path="hosts" element={<HostManagementPage s={s} change={change} />} />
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
