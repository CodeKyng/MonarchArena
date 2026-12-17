import { useEffect, useState, type ReactNode } from "react"
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useOutletContext,
  useNavigate,
  useSearchParams,
} from "react-router"
import {
  LayoutDashboard,
  Trophy,
  Swords,
  Crown,
  Wallet,
  Flag,
  UserRound,
  LifeBuoy,
  Search,
  Bell,
  ArrowUpRight,
  ChevronRight,
  Megaphone,
  X,
} from "lucide-react"
import { events } from "@/lib/tournaments"
import {
  initial,
  season,
  money,
  games,
  names,
  statuses,
  today,
  type Player,
  type Edit,
} from "./data"
import { WalletPage, HostPage, ProfilePage, SupportPage } from "./Management"
import "./dashboard.css"

const pages = [
  ["", "Overview", LayoutDashboard],
  ["tournaments", "Tournaments", Trophy],
  ["matches", "My Matches", Swords],
  ["leaderboard", "Leaderboard", Crown],
  ["wallet", "Wallet", Wallet],
  ["host", "Host Center", Flag],
  ["profile", "Profile", UserRound],
  ["support", "Support", LifeBuoy],
] as const
export function Panel({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="db-panel">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
export function Stats({ items }: { items: [string, string | number][] }) {
  return (
    <div className="db-stats">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}
export function Tabs({
  items,
  value,
  onChange,
}: {
  items: string[]
  value: string
  onChange: (s: string) => void
}) {
  return (
    <div className="db-tabs">
      {items.map((s) => (
        <button key={s} aria-pressed={s === value} onClick={() => onChange(s)}>
          {s}
        </button>
      ))}
    </div>
  )
}
export function Table({
  heads,
  rows,
}: {
  heads: string[]
  rows: ReactNode[][]
}) {
  return (
    <div className="db-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export type Props = { p: Player; edit: Edit; notify: (s: string) => void }
export default function Dashboard() {
  const uid = useOutletContext<string>()
  return <Workspace key={uid} uid={uid} />
}
function Workspace({ uid }: { uid: string }) {
  const key = "monarch.dashboard.v1." + uid
  const [p, setP] = useState<Player>(() => {
    try {
      return { ...initial, ...JSON.parse(localStorage.getItem(key) || "{}") }
    } catch {
      return initial
    }
  })
  const [message, notify] = useState(""),
    [bell, setBell] = useState(false),
    [q, setQ] = useState("")
  const nav = useNavigate(),
    loc = useLocation()
  const edit: Edit = (changes) => {
    const next = { ...p, ...changes }
    setP(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      notify("Browser storage is unavailable. Changes last for this session.")
    }
  }
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => notify(""), 5000)
    return () => clearTimeout(timer)
  }, [message])
  const props = { p, edit, notify }
  return (
    <div className="db">
      <aside>
        <Link to="/" className="db-brand">
          <img src="/monarch-crest.png" alt="" />
          Monarch<span>Arena</span>
        </Link>
        <nav>
          {pages.map(([path, label, Icon]) => (
            <NavLink
              end
              key={label}
              to={"/dashboard" + (path ? "/" + path : "")}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="db-sidefoot">
          <Crown /> Season 02
        </div>
      </aside>
      <main>
        <header className="db-bar">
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
          <button
            aria-label="Notifications"
            aria-expanded={bell}
            onClick={() => {
              setBell(!bell)
              edit({ notices: false })
            }}
          >
            <Bell />
            {p.notices && <i />}
          </button>
          <Link
            to="/dashboard/profile"
            className="db-avatar"
            aria-label="My profile"
          >
            {p.tag.slice(0, 2)}
          </Link>
          {bell && (
            <div className="db-pop">
              <strong>Announcements</strong>
              <p>{season}</p>
            </div>
          )}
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
            <Route path="leaderboard" element={<Ranking />} />
            <Route path="wallet" element={<WalletPage {...props} />} />
            <Route path="host" element={<HostPage {...props} />} />
            <Route path="profile" element={<ProfilePage {...props} />} />
            <Route path="support" element={<SupportPage {...props} />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
      {message && (
        <div className="db-toast" role="status">
          {message}
          <button aria-label="Dismiss" onClick={() => notify("")}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
function Experience() {
  return (
    <div className="db-xp">
      <div>
        <b>Adventurer</b>
        <small>650 / 1,000 XP to Elder</small>
      </div>
      <progress value={650} max={1000} />
    </div>
  )
}
function Checkin({ title, p, edit }: Props & { title: string }) {
  return (
    <button
      className="db-gold"
      disabled={p.checked.includes(title)}
      onClick={() => edit({ checked: [...p.checked, title] })}
    >
      {p.checked.includes(title) ? "Checked in" : "Check-in for Match"}
    </button>
  )
}
function Overview(props: Props) {
  const { p } = props
  return (
    <>
      <div className="db-hero">
        <div>
          <small>PLAYER OVERVIEW</small>
          <h1>
            Welcome back,
            <br />
            {p.tag} 👑
          </h1>
          <Experience />
        </div>
        <img src="/monarch-crest.png" alt="" />
      </div>
      <div className="db-overstats">
        <div className="db-next">
          <small>Next match · Crown Cup</small>
          <h3>FC 26 vs. LunaByte</h3>
          <p>Today · 18:00 WAT</p>
          <Checkin {...props} title="Crown Cup" />
        </div>
        <Stats
          items={[
            ["Total winnings", "₦75,000"],
            ["Win rate", "75%"],
            ["Tournaments joined", 11 + p.joined.length],
          ]}
        />
      </div>
      <div className="db-heading">
        <h2>Upcoming tournaments</h2>
        <Link to="/dashboard/tournaments">
          Browse all <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="db-grid">
        {events.slice(1, 4).map((e) => (
          <EventCard key={e.title} event={e} {...props} />
        ))}
      </div>
      <Panel title="Announcements">
        <p className="db-inline">
          <Megaphone />
          {season}
        </p>
      </Panel>
    </>
  )
}
function EventCard({
  event: e,
  p,
  edit,
  notify,
}: Props & { event: (typeof events)[number] }) {
  const status = statuses[events.indexOf(e)],
    joined = p.joined.includes(e.title)
  return (
    <article className="db-event">
      <div>
        <img src={e.image} alt="" />
        <small>{status}</small>
      </div>
      <section>
        <small>{e.game}</small>
        <h3>{e.title}</h3>
        <b>{e.prize} prize pool</b>
        <p>
          {e.fee ? money(e.fee) : "Free"} entry ·{" "}
          {e.filled + (joined && e.title !== "Crown Cup" ? 1 : 0)}/{e.max} slots
        </p>
        <p>{e.time} WAT</p>
        {joined ? (
          <Link className="db-action" to="/dashboard/matches">
            View match →
          </Link>
        ) : status === "Past" ? (
          <details>
            <summary>View result</summary>
            <p>Champion · RookNine</p>
          </details>
        ) : (
          <button
            className="db-action"
            onClick={() => {
              if (p.balance < e.fee) {
                notify("Insufficient preview balance.")
                return
              }
              edit({
                joined: [...p.joined, e.title],
                balance: p.balance - e.fee,
                spent: p.spent + e.fee,
                tx: e.fee
                  ? [
                      {
                        date: today(),
                        type: "Entry Fee",
                        event: e.title,
                        amount: -e.fee,
                        status: "Paid",
                      },
                      ...p.tx,
                    ]
                  : p.tx,
              })
              notify("Registered for " + e.title)
            }}
          >
            Register
          </button>
        )}
      </section>
    </article>
  )
}
function Browse(props: Props) {
  const [params, setParams] = useSearchParams(),
    q = params.get("q") ?? ""
  const [filter, setFilter] = useState("All"),
    [game, setGame] = useState("")
  const list = events.filter(
    (e, i) =>
      (!game || game === e.game) &&
      (e.title + " " + e.game).toLowerCase().includes(q.toLowerCase()) &&
      (filter === "All" ||
        filter === statuses[i] ||
        (filter === "Free" && !e.fee) ||
        (filter === "Paid" && e.fee > 0) ||
        (filter === "Web3" && e.web3))
  )
  return (
    <>
      <h1>Browse Tournaments</h1>
      <Tabs
        items={["All", "Live Now", "Upcoming", "Past", "Free", "Paid", "Web3"]}
        value={filter}
        onChange={setFilter}
      />
      <div className="db-line">
        <input
          aria-label="Search by tournament or game"
          placeholder="Tournament or game"
          value={q}
          onChange={(e) => setParams({ q: e.target.value }, { replace: true })}
        />
        <select
          aria-label="Game filter"
          value={game}
          onChange={(e) => setGame(e.target.value)}
        >
          <option value="">All games</option>
          {games.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <div className="db-grid">
        {list.map((e) => (
          <EventCard key={e.title} event={e} {...props} />
        ))}
      </div>
      {!list.length && <p>No tournaments match these filters.</p>}
    </>
  )
}
function Matches(props: Props) {
  const [tab, set] = useState("Upcoming")
  const { p } = props
  return (
    <>
      <h1>My Matches</h1>
      <Tabs
        items={["Upcoming", "Results", "Bracket"]}
        value={tab}
        onChange={set}
      />
      {tab === "Bracket" ? (
        <Panel title="Crown Cup bracket">
          <div className="db-bracket">
            {[
              [
                "Round 1",
                p.tag + " vs LunaByte",
                "EmberFox vs Vanta",
                "ArcScout vs NovaRush",
                "RookNine vs Knightfall",
              ],
              [
                "Semi-Final",
                "Winner R1 vs Winner R2",
                "Winner R3 vs Winner R4",
              ],
              ["Final", "Semifinal winners"],
            ].map(([r, ...slots]) => (
              <div key={r}>
                <b>{r}</b>
                {slots.map((s) => (
                  <p key={s}>{s}</p>
                ))}
              </div>
            ))}
          </div>
        </Panel>
      ) : (
        <Panel
          title={tab === "Results" ? "Completed matches" : "Scheduled matches"}
        >
          {tab === "Upcoming" && !p.joined.length ? (
            <Link to="/dashboard/tournaments">
              No matches yet - Join a tournament
            </Link>
          ) : (
            <Table
              heads={[
                "Game",
                "Opponent",
                "Tournament",
                "Date / time",
                "Result",
                "Score",
                "",
              ]}
              rows={
                tab === "Upcoming"
                  ? events
                      .filter((e) => p.joined.includes(e.title))
                      .map((e) => [
                        e.game,
                        e.title === "Crown Cup"
                          ? "LunaByte"
                          : "Awaiting pairing",
                        e.title,
                        e.time + " WAT",
                        "Pending",
                        "—",
                        <Checkin {...props} title={e.title} />,
                      ])
                  : [
                      [
                        "FC 26",
                        "ArcScout",
                        "Royal Invitational",
                        "Dec 14 · 16:00",
                        "Win",
                        "3–1",
                        "",
                      ],
                      [
                        "Chess",
                        "RookNine",
                        "Rapid Open",
                        "Dec 12 · 17:00",
                        "Loss",
                        "0–1",
                        "",
                      ],
                    ]
              }
            />
          )}
        </Panel>
      )}
    </>
  )
}
function Ranking() {
  const [period, set] = useState("This Season"),
    [game, setGame] = useState(games[0])
  const players = names
    .map((n, i) => {
      const points =
        period === "All Time"
          ? 9000 - i * 418 + (i % 3) * 600
          : period === "By Game"
            ? 1900 - ((i * 197 + games.indexOf(game) * 311) % 1600)
            : 5200 - i * 360
      return { n, points }
    })
    .sort((a, b) => b.points - a.points)
  return (
    <>
      <h1>Leaderboard &amp; Rank</h1>
      <Panel title="Your rank · #12">
        <Experience />
        <Stats
          items={[
            ["Wins", 18],
            ["Points", "1,250"],
          ]}
        />
        <div className="db-tabs">
          {["Rookie", "Adventurer", "Elder", "Monarch"].map((r) => (
            <span className={r === "Adventurer" ? "current" : ""} key={r}>
              {r}
            </span>
          ))}
        </div>
      </Panel>
      <Panel title="Top 10 players">
        <Tabs
          items={["This Season", "All Time", "By Game"]}
          value={period}
          onChange={set}
        />
        {period === "By Game" && (
          <select
            aria-label="Leaderboard game"
            value={game}
            onChange={(e) => setGame(e.target.value)}
          >
            {games.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        )}
        <Table
          heads={["Rank", "Player", "Wins", "Points", "Prize won"]}
          rows={players.map(({ n, points }, i) => [
            i + 1,
            <span className="db-inline">
              <i className="db-avatar">{n.slice(0, 2)}</i>
              {n}
            </span>,
            Math.floor(points / 100),
            points,
            money(Math.floor(points / 5) * 100),
          ])}
        />
      </Panel>
    </>
  )
}


