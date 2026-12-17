import { useEffect, useState } from "react"
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router"
import { onIdTokenChanged } from "@firebase/auth"
import { auth } from "@/lib/firebase"
import {
  LayoutDashboard,
  Trophy,
  Users,
  Flag,
  Wallet,
  ShieldAlert,
  Settings as Gear,
  Bell,
  Search,
  Menu,
  Activity,
  ShieldCheck,
} from "lucide-react"
import { Badge, Dialog, Grid, Table, type Prompt } from "./ui"
import { key, seed, money, type Change, type Store } from "./model"
import {
  Hosts,
  Players,
  Tournaments,
  showTournament,
  type Props,
} from "./PeopleEvents"
import { Payments, Reports, Settings, feeTotal } from "./Operations"
import "./admin.css"
const pages = [
  ["", "Admin Overview", LayoutDashboard],
  ["tournaments", "Tournaments", Trophy],
  ["players", "Players", Users],
  ["hosts", "Hosts", Flag],
  ["payments", "Payments", Wallet],
  ["reports", "Reports", ShieldAlert],
  ["settings", "Settings", Gear],
] as const
function Overview({ s, ask }: Props) {
  const live = s.tournaments.filter((t) => t.status === "Live")
  const counts = [18, 26, 22, 31, 27, 39, 34]
  return (
    <>
      <div className="ad-heading">
        <div>
          <small>ADMIN OVERVIEW</small>
          <h1>Welcome back, Admin 👑</h1>
        </div>
        <time>
          {new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </time>
      </div>
      <Grid
        items={[
          ["Total players", "1,240"],
          ["Live tournaments", live.length],
          ["Total prize paid", money(feeTotal(s))],
          [
            "Pending payouts",
            s.payments.filter((p) => p.status === "Pending").length,
          ],
          [
            "Open disputes",
            s.reports.filter((r) => r.status === "Open").length,
          ],
          ["New signups today", 34],
        ]}
      />
      <div className="ad-split">
        <section>
          <h2>Signups last 7 days</h2>
          <div className="ad-chart">
            {counts.map((v, i) => {
              const d = new Date()
              d.setDate(d.getDate() - 6 + i)
              return (
                <div key={i}>
                  <strong>{v}</strong>
                  <i style={{ height: v * 2.5 }} />
                  <small>
                    {d.toLocaleDateString("en-GB", { weekday: "short" })}
                  </small>
                </div>
              )
            })}
          </div>
        </section>
        <section>
          <h2>Recent activity</h2>
          <ul className="ad-feed">
            {s.activity.slice(0, 4).map((a, i) => (
              <li key={i}>
                <Activity />
                {a}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section>
        <div className="ad-heading">
          <h2>Live tournaments</h2>
          <Link to="tournaments">View all →</Link>
        </div>
        <Table
          heads={["Tournament", "Game", "Players", "Status", ""]}
          rows={live
            .slice(0, 4)
            .map((t) => [
              t.name,
              t.game,
              t.players + "/" + t.max,
              <Badge v={t.status} />,
              <button onClick={() => showTournament(t, ask)}>View</button>,
            ])}
        />
      </section>
    </>
  )
}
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
  const [s, set] = useState<Store>(() => {
      try {
        return JSON.parse(localStorage.getItem(key) || "null") ?? seed()
      } catch {
        return seed()
      }
    }),
    [prompt, ask] = useState<Prompt | null>(null),
    [message, notify] = useState(""),
    [mobile, menu] = useState(false),
    [q, search] = useState("")
  const navigate = useNavigate()
  const change: Change = (msg, apply) => {
    const next = structuredClone(s)
    apply(next)
    next.activity.unshift(msg)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      window.dispatchEvent(new Event("admin-preview-changed"))
      notify(msg)
    } catch {
      notify(msg + " · Browser storage is unavailable.")
    }
    set(next)
  }
  const props = { s, change, ask }
  const open = s.reports.filter((r) => r.status === "Open").length
  return (
    <div className="ad">
      <aside className={mobile ? "expanded" : ""}>
        <Link to="/" className="ad-brand">
          <img src="/monarch-crest.png" alt="" />
          Monarch<span>Arena</span>
        </Link>
        <small>ADMINISTRATION</small>
        <nav>
          {pages.map(([path, title, Icon]) => (
            <NavLink
              end
              key={title}
              onClick={() => menu(false)}
              to={"/admin" + (path ? "/" + path : "")}
            >
              <Icon />
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="ad-identity">
          <i>CK</i>
          <div>
            <b>CodeKyng</b>
            <small>Super Admin</small>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button
            aria-label="Toggle admin navigation"
            aria-expanded={mobile}
            className="ad-menu"
            onClick={() => menu(!mobile)}
          >
            <Menu />
          </button>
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
              {message}
              <button
                aria-label="Dismiss notification"
                onClick={() => notify("")}
              >
                ×
              </button>
            </div>
          )}
          <Routes>
            <Route index element={<Overview {...props} />} />
            <Route path="tournaments" element={<Tournaments {...props} />} />
            <Route path="players" element={<Players {...props} />} />
            <Route path="hosts" element={<Hosts {...props} />} />
            <Route path="payments" element={<Payments {...props} />} />
            <Route path="reports" element={<Reports {...props} />} />
            <Route path="settings" element={<Settings {...props} />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </main>
      {prompt && (
        <Dialog key={prompt.title} prompt={prompt} close={() => ask(null)} />
      )}
    </div>
  )
}


