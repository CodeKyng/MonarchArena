import { GamerTag } from "@/components/GamerTag"
import {ArenaDialog} from "@/components/ArenaDialog"
import { TournamentLink } from "@/components/TournamentLink"
import { setDoc } from "@firebase/firestore"
import { useDocument, documentAt } from "@/lib/firestore"
import { useSession } from "@/lib/session"
import { useState, type ReactNode } from "react"
import { Link } from "react-router"
import {
  ArrowRight,
  Crown,
  Trophy,
  Swords,
  Radar,
  FlaskConical,
  Compass,
  ShieldCheck,
  Wallet,
  Landmark,
  Coins,
  Radio,
  Clock,
  Users,
  Plus,
  Share2,
  Network,
  Flag,
  ChevronDown,
  Menu,
  X,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import "./kingdom.css"

import { events, sampleId } from "@/lib/tournaments"
const leaders = [
  ["CrownShift", 18, 4820, "₦120,000"],
  ["LunaByte", 16, 4510, "₦95,000"],
  ["RookNine", 14, 4080, "₦80,000"],
  ["EmberFox", 12, 3720, "₦65,000"],
  ["Knightfall", 10, 3460, "₦50,000"],
  ["PixelPilot", 9, 3120, "₦40,000"],
  ["NovaRush", 8, 2960, "₦35,000"],
  ["ArcScout", 7, 2700, "₦25,000"],
]
const nav = [
  ["Tournaments", "#tournaments"],
  ["Rankings", "#rankings"],
  ["Leaderboard", "#leaderboard"],
  ["Host", "#host"],
]
const roles = [
  {
    name: "Combatant",
    icon: Swords,
    copy: "Compete in matches and bring titles home.",
  },
  {
    name: "Hunter",
    icon: Radar,
    copy: "Scout talent and spot early opportunities.",
  },
  {
    name: "Alchemist",
    icon: FlaskConical,
    copy: "Build tools and develop new ways to play.",
  },
  {
    name: "Explorer",
    icon: Compass,
    copy: "Discover new games for the guild.",
  },
  {
    name: "Escort",
    icon: ShieldCheck,
    copy: "Guide newcomers through their first event.",
  },
]
const faq = [
  [
    "How do I join?",
    "Choose a tournament and select Register to review its entry details. Create an account to join MonarchArena.",
  ],
  [
    "Do I need a wallet?",
    "Only events marked Web3 require a compatible wallet. You can explore the arena and create an account with email or Google.",
  ],
  [
    "How do I get paid?",
    "Check the event’s prize terms for the payout method and timing. The organizer verifies results before releasing prizes.",
  ],
  [
    "Can I host my own tournament?",
    "Yes. Start with a host account, then choose your game, entry rules and bracket format.",
  ],
  [
    "What games are supported?",
    "The arena lineup features FC 26, Call of Duty, PUBG Mobile, Free Fire, Fortnite and Chess.",
  ],
]
function Brand() {
  return (
    <Link className="brand" to="/">
      <img src="/monarch-crest.png" alt="" width="36" height="36" /> Monarch
      <span>Arena</span>
    </Link>
  )
}
function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section className="realm-section" id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}
export default function LandingPage() {
  const user = useSession()
  const featured =
    useDocument<{
      events: { id: string; name: string; game: string; prize: string }[]
    }>("arenaPublic/featured").value?.events ?? []
  const [filter, setFilter] = useState("All")
  const [allRanks, setAllRanks] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [detail, setDetail] = useState<{
    title: ReactNode
    body: ReactNode
  } | null>(null)
  const [selectedGame, setSelectedGame] = useState("")
  function social(name: string) {
    const url = import.meta.env["VITE_COMMUNITY_" + name.toUpperCase() + "_URL"]
    return url ? (
      <a key={name} href={url} target="_blank" rel="noreferrer">
        {name} ↗
      </a>
    ) : (
      <button
        key={name}
        onClick={() =>
          setDetail({
            title: name,
            body: "The official MonarchArena community link will appear here when it is published.",
          })
        }
      >
        {name} ↗
      </button>
    )
  }
  const visible = events.filter(
    (e) =>
      (!selectedGame || selectedGame === e.game) &&
      (filter === "All" ||
        (filter === "Free" && e.fee === 0) ||
        (filter === "Paid" && e.fee > 0) ||
        (filter === "Web3" && e.web3))
  )
  return (
    <div className="kingdom">
      <header className="realm-header">
        <div className="realm-wrap mast">
          <Brand />
          <nav className={mobile ? "open" : ""}>
            {nav.map(([label, href]) => (
              <a key={label} href={href} onClick={() => setMobile(false)}>
                {label}
              </a>
            ))}
          </nav>
          <div className="actions">
            {user ? (
              <Link to="/dashboard" className="gold-btn">
                Dashboard
              </Link>
            ) : (
              <>
                <Link className="login" to="/login">
                  Log in
                </Link>
                <Link className="gold-btn" to="/signup">
                  Sign up <ArrowRight />
                </Link>
              </>
            )}
            <button
              className="menu-toggle"
              aria-label="Toggle navigation"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="royal-hero">
          <div className="realm-wrap hero-inner">
            <div>
              <h1>
                Enter the Arena.
                <br />
                <em>Fight for the Throne.</em>
              </h1>
              <p>
                Host &amp; join gaming tournaments. No stress. Just compete.
              </p>
              <div className="actions">
                <a className="gold-btn" href="#tournaments">
                  <Trophy /> Join a Tournament
                </a>
                <Link className="line-btn" to="/signup">
                  <Crown /> Host a Tournament
                </Link>
              </div>
            </div>
            <div className="crest" aria-hidden>
              <img
                src="/monarch-crest.png"
                alt=""
                className="relative w-3/5 max-w-72 drop-shadow-2xl"
              />
            </div>
          </div>
        </section>
        <div className="live-strip">
          <div className="realm-wrap">
            <Radio /> <strong>LIVE NOW:</strong>{" "}
            <TournamentLink name="Crown Cup">FC 26 Tournament</TournamentLink> -
            ₦50,000 Prize Pool - 12 slots left{" "}
            <a href="#tournaments" aria-label="See tournament listings">
              <ArrowRight />
            </a>
          </div>
        </div>
        <div className="realm-wrap">
          <Section id="tournaments" title="Live now / Upcoming tournaments">
            <div className="toolbar">
              <p>Preview events · All times WAT</p>
              <div className="filters" aria-label="Entry filters">
                {["All", "Free", "Paid", "Web3"].map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => {
                      setFilter(f)
                      setSelectedGame("")
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            {selectedGame && (
              <button className="text-btn" onClick={() => setSelectedGame("")}>
                Clear game filter · {selectedGame} ×
              </button>
            )}
            {featured.length > 0 && (
              <aside className="panel">
                <h3>Featured tournaments</h3>
                {featured.map((t) => (
                  <p key={t.id}>
                    <strong>
                      <TournamentLink name={t.name} tournament={t} />
                    </strong>{" "}
                    · {t.game} · {t.prize}
                  </p>
                ))}
              </aside>
            )}
            <div className="event-grid">
              {visible.map((e) => (
                <Card key={e.game} className="event">
                  <div className="cover">
                    <img loading="lazy" src={e.image} alt="" />
                    <span>
                      {e.game === "FC 26"
                        ? "● Live"
                        : e.web3
                          ? "Web3"
                          : "Upcoming"}
                    </span>
                  </div>
                  <div className="event-info">
                    <small>{e.game}</small>
                    <h3>
                      <Link to={"/dashboard/community/" + sampleId(e.title)}>
                        {e.title}
                      </Link>
                    </h3>
                    <p>
                      <Trophy />
                      {e.prize} prize pool
                    </p>
                    <p>
                      <Users />
                      {e.max - e.filled} slots left · {e.filled}/{e.max} filled
                    </p>
                    <progress
                      value={e.filled}
                      max={e.max}
                      aria-label="Registration capacity"
                    />
                    <p>
                      <Clock />
                      {e.time} WAT
                    </p>
                    <div className="event-foot">
                      <strong>
                        {e.fee ? "₦" + e.fee.toLocaleString("en-NG") : "Free"}{" "}
                        entry
                      </strong>
                      <button
                        onClick={() =>
                          setDetail({
                            title: (
                              <>
                                {e.game} · <TournamentLink name={e.title} />
                              </>
                            ),
                            body: (
                              <>
                                <p>
                                  {e.time} WAT · {e.prize} prize pool
                                </p>
                                <p>
                                  This preview event is not accepting entries
                                  yet.
                                </p>
                                <Link className="gold-btn" to="/signup">
                                  Join MonarchArena
                                </Link>
                              </>
                            ),
                          })
                        }
                      >
                        Register <ArrowRight />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Section>
          <Section id="how" title="How it works">
            <div className="how-grid">
              {[
                [
                  Flag,
                  "Pick a Tournament",
                  "Find your game and check the entry rules.",
                ],
                [
                  Wallet,
                  "Register / Connect Wallet",
                  "Enter with your account or connect a wallet for Web3 events.",
                ],
                [
                  Trophy,
                  "Play, Win, Get Paid",
                  "Play your rounds and claim your verified prize.",
                ],
              ].map(([Icon, title, copy], i) => {
                const Symbol = Icon as typeof Flag
                return (
                  <article className="panel" key={String(title)}>
                    <Symbol />
                    <small>Step {i + 1}</small>
                    <h3>{String(title)}</h3>
                    <p>{String(copy)}</p>
                  </article>
                )
              })}
              <article className="panel host-mini">
                <Share2 />
                <h3>For hosts</h3>
                <p>Create → Share Link → Manage Bracket</p>
                <a href="#host">Explore hosting ↗</a>
              </article>
            </div>
          </Section>
          <Section id="games" title="Games we host">
            <div className="game-strip">
              {events.map((e) => (
                <a
                  key={e.game}
                  href="#tournaments"
                  onClick={() => {
                    setSelectedGame(e.game)
                    setFilter("All")
                  }}
                >
                  <img loading="lazy" alt="" src={e.image} />
                  <strong>{e.game}</strong>
                </a>
              ))}
              <button
                onClick={() =>
                  setDetail({
                    title: "Request a game",
                    body: (
                      <form
                        onSubmit={async (event) => {
                          event.preventDefault()
                          const name = String(
                            new FormData(event.currentTarget).get("game")
                          ).trim()
                          if (name) {
                            try {
                              if (!user) {
                                setDetail({
                                  title: "Sign in to request a game",
                                  body: <Link to="/login">Log in</Link>,
                                })
                                return
                              }
                              await setDoc(
                                documentAt("arenaGameRequests/" + user.uid),
                                { name }
                              )
                              setDetail({
                                title: "Game request saved",
                                body: "Your suggestion was submitted to MonarchArena.",
                              })
                            } catch {
                              setDetail({
                                title: "Storage unavailable",
                                body: "Your request could not be submitted. Try again.",
                              })
                            }
                          }
                        }}
                      >
                        <label>
                          Game name
                          <input
                            required
                            pattern=".*\S.*"
                            name="game"
                            maxLength={80}
                          />
                        </label>
                        <button className="gold-btn">Submit request</button>
                      </form>
                    ),
                  })
                }
              >
                <Plus />
                Request a Game
              </button>
            </div>
          </Section>
          <Section id="rankings" title="The Monarch ranking system">
            <p>
              Earn XP by competing and winning. Your rank carries across
              tournaments.
            </p>
            <div className="rank-grid">
              {["Rookie", "Adventurer", "Elder", "Monarch"].map((rank, i) => (
                <article key={rank} className={"rank rank-" + i}>
                  <Crown />
                  <h3>{rank}</h3>
                  <p>
                    {
                      [
                        "0–999 XP",
                        "1,000–4,999 XP",
                        "5,000–9,999 XP",
                        "10,000+ XP",
                      ][i]
                    }
                  </p>
                  <progress value={i + 1} max={4} aria-label={rank + " tier"} />
                </article>
              ))}
            </div>
          </Section>
          <Section id="guild" title="Find your guild role">
            <div className="role-grid">
              {roles.map(({ name, icon: Icon, copy }) => (
                <article key={name} className="panel">
                  <Icon />
                  <h3>{name}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </Section>
          <Section id="leaderboard" title="Season leaderboard">
            <div className="toolbar">
              <p>Top Monarchs this season · Sample standings</p>
              <button
                className="line-btn"
                aria-expanded={allRanks}
                onClick={() => setAllRanks(!allRanks)}
              >
                {allRanks ? "Show Top 5" : "View Full Leaderboard"}{" "}
                <ArrowRight />
              </button>
            </div>
            <div className="scoreboard">
              <table>
                <thead>
                  <tr>
                    {["Rank", "Name", "Wins", "Points", "Prize Won"].map(
                      (v) => (
                        <th key={v}>{v}</th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {leaders
                    .slice(0, allRanks ? leaders.length : 5)
                    .map(([name, wins, points, prize], i) => (
                      <tr key={name}>
                        <td>{i + 1}</td>
                        <td><GamerTag tag={String(name)}/></td>
                        <td>{wins}</td>
                        <td>{points.toLocaleString()}</td>
                        <td>{prize}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Section>
          <section className="host-banner realm-section" id="host">
            <small>For organizers</small>
            <h2>Host in 5 Minutes</h2>
            <div className="features">
              {[
                [Network, "Create bracket"],
                [Users, "Collect entries"],
                [Wallet, "Auto payouts"],
                [ShieldCheck, "Anti-cheat / Verification"],
              ].map(([Icon, name]) => {
                const Symbol = Icon as typeof Network
                return (
                  <span key={String(name)}>
                    <Symbol />
                    {String(name)}
                  </span>
                )
              })}
            </div>
            <Link className="gold-btn" to="/signup">
              Start Hosting <ArrowRight />
            </Link>
          </section>
          <Section id="prizes" title="Prizes & payouts">
            <p>
              See the prize pool before you enter. Once results are verified,
              winners receive payouts by bank transfer or wallet. Transfer times
              depend on the payment network.
            </p>
            <div className="features">
              <span>
                <Landmark />
                Bank transfer
              </span>
              <span>
                <Coins />
                USDT
              </span>
              <span>
                <Wallet />
                Wallet
              </span>
            </div>
          </Section>
          <Section id="community" title="Inside the community">
            <div className="toolbar">
              <p>Illustrative player and host testimonials</p>
              <div className="social">
                {social("Discord")}
                {social("X")}
              </div>
            </div>
            <div className="quote-grid">
              {[
                [
                  "Luna",
                  "FC player",
                  "I check the entry fee and kickoff time before I pick my cup.",
                ],
                [
                  "Rook",
                  "Chess player",
                  "I want to see the tiebreak rules before my first move.",
                ],
                [
                  "Nova",
                  "Tournament host",
                  "One bracket link keeps every captain on the same page.",
                ],
              ].map(([name, role, quote]) => (
                <figure className="panel" key={name}>
                  <blockquote>“{quote}”</blockquote>
                  <figcaption>
                    <GamerTag tag={String(name)}/> <small>{role}</small>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>
          <Section id="faq" title="Frequently asked questions">
            <div className="questions">
              {faq.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <ChevronDown />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </Section>
          <section className="final-cta">
            <Crown />
            <h2>Your throne is waiting.</h2>
            <Link className="gold-btn" to="/signup">
              Join MonarchArena <ArrowRight />
            </Link>
          </section>
        </div>
      </main>
      <footer className="realm-wrap">
        <Brand />
        <nav>
          {[
            ...nav.filter(([n]) => n !== "Rankings"),
            ["Community", "#community"],
          ].map(([n, h]) => (
            <a key={n} href={h}>
              {n}
            </a>
          ))}
        </nav>
        <div className="social">
          {["X", "Discord", "Instagram"].map(social)}
        </div>
        <small>© 2026 MonarchArena</small>
      </footer>
      {detail && (
        <ArenaDialog title={detail.title} close={()=>setDetail(null)}>{detail.body}</ArenaDialog>
      )}
    </div>
  )
}

