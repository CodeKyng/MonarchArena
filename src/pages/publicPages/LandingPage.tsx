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

const events = [
  {
    game: "FC 26",
    title: "Crown Cup",
    prize: "₦50,000",
    fee: 0,
    filled: 20,
    max: 32,
    time: "Today · 18:00",
    image:
      "https://store-images.s-microsoft.com/image/apps.39200.14145291960194275.263e78bd-2ea0-43c6-8a5b-5578131f4b02.ba171ef6-2bab-4956-b9d7-e67e253520d1",
  },
  {
    game: "Call of Duty",
    title: "Royal Skirmish",
    prize: "₦75,000",
    fee: 1500,
    filled: 24,
    max: 32,
    time: "Fri · 20:00",
    image:
      "https://images.wallpapersden.com/image/download/call-of-duty-mobile-game_a2pmZ2aUmZqaraWkpJRnaWtlrW5lZQ.jpg",
  },
  {
    game: "PUBG Mobile",
    title: "Last Squad Standing",
    prize: "100 USDT",
    fee: 1000,
    filled: 16,
    max: 24,
    time: "Sat · 16:00",
    web3: true,
    image:
      "https://cdn.neowin.com/news/images/uploaded/2020/08/1598292310_pubgmoile.jpg",
  },
  {
    game: "Free Fire",
    title: "Ember Clash",
    prize: "₦30,000",
    fee: 0,
    filled: 30,
    max: 48,
    time: "Sat · 18:00",
    image:
      "https://staticg.sportskeeda.com/editor/2023/03/77790-16779898880901-1920.jpg",
  },
  {
    game: "Fortnite",
    title: "Victory Circuit",
    prize: "₦60,000",
    fee: 1000,
    filled: 34,
    max: 50,
    time: "Sun · 15:00",
    image: "https://wallpaper.dog/large/992576.jpg",
  },
  {
    game: "Chess",
    title: "King’s Gambit",
    prize: "₦20,000",
    fee: 0,
    filled: 12,
    max: 16,
    time: "Sun · 17:00",
    image:
      "https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=720&q=85",
  },
]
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
      <Crown aria-hidden /> Monarch<span>Arena</span>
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
  const [filter, setFilter] = useState("All")
  const [allRanks, setAllRanks] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [detail, setDetail] = useState<{
    title: string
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
            <Link className="login" to="/login">
              Log in
            </Link>
            <Link className="gold-btn" to="/signup">
              Join Now <ArrowRight />
            </Link>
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
              <div>
                <Crown />
              </div>
            </div>
          </div>
        </section>
        <div className="live-strip">
          <div className="realm-wrap">
            <Radio /> <strong>LIVE NOW:</strong> FC 26 Tournament - ₦50,000
            Prize Pool - 12 slots left{" "}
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
                    <h3>{e.title}</h3>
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
                            title: e.game + " · " + e.title,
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
                        onSubmit={(event) => {
                          event.preventDefault()
                          const name = String(
                            new FormData(event.currentTarget).get("game")
                          ).trim()
                          if (name) {
                            try {
                              localStorage.setItem(
                                "monarch-requested-game",
                                name
                              )
                              setDetail({
                                title: "Game request saved",
                                body: "Your suggestion is saved on this device.",
                              })
                            } catch {
                              setDetail({
                                title: "Storage unavailable",
                                body: "Your browser could not save this request.",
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
                        <button className="gold-btn">
                          Save request locally
                        </button>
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
                        <td>{name}</td>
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
                    {name} <small>{role}</small>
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
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal()
          }}
          onClose={() => setDetail(null)}
          aria-labelledby="detail-title"
        >
          <button
            className="close"
            aria-label="Close"
            onClick={() => setDetail(null)}
          >
            <X />
          </button>
          <h2 id="detail-title">{detail.title}</h2>
          {detail.body}
        </dialog>
      )}
    </div>
  )
}
