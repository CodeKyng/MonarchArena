import { GamerTag } from "@/components/GamerTag"
import { PlayerDetails, playerSummary } from "./Players"
import { prizePlaces, prizeFormatError } from "@/lib/prizeFormat"
import {ArenaDialog} from "@/components/ArenaDialog"
import { TournamentLink } from "@/components/TournamentLink"
import { useSession } from "@/lib/session"
import { publishPage, hostedId } from "@/lib/community"
import { Link } from "react-router"
import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router"
import { sendPasswordResetEmail, signOut } from "@firebase/auth"
import { auth } from "@/lib/firebase"
import { Panel, Stats, Table, type Props } from "./Dashboard"
import { games, money, today, type Hosted } from "./data"

function data(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >
}
export function WalletPage({ p, edit, notify }: Props) {
  const [action, set] = useState("")
  return (
    <>
      <h1>Wallet &amp; Payouts</h1>
      <div className="db-balance">
        <small>AVAILABLE BALANCE</small>
        <h2>{money(p.balance)}</h2>
        <div className="db-line">
          {["Withdraw", "Add Funds"].map((a) => (
            <button className="db-gold" key={a} onClick={() => set(a)}>
              {a}
            </button>
          ))}
        </div>
      </div>
      <Stats
        items={[
          ["Total earned", "₦75,000"],
          ["Total spent on entries", money(p.spent)],
          [
            "Pending payouts",
            money(
              -p.tx
                .filter(
                  (t) => t.type === "Withdrawal" && t.status === "Pending"
                )
                .reduce((s, t) => s + t.amount, 0)
            ),
          ],
        ]}
      />
      <Panel title="Payout methods">
        <div className="db-line">
          {["Bank Transfer", "USDT Wallet"].map((m, i) => (
            <button className="db-action" key={m} onClick={() => set(m)}>
              {i ? "Add Wallet" : "Add Bank"}
            </button>
          ))}
        </div>
        {p.methods.map((m) => (
          <p key={m}>{m}</p>
        ))}
      </Panel>
      {action && (
        <ArenaDialog title={action} close={()=>set("")}>
          <form
            key={action}
            className="db-form"
            onSubmit={(e) => {
              const d = data(e)
              if (action === "Bank Transfer" || action === "USDT Wallet") {
                const method = action + " · " + d.label.trim()
                if (!p.methods.includes(method))
                  edit({ methods: [...p.methods, method] })
              } else {
                const amount =
                  Number(d.amount) * (action === "Withdraw" ? -1 : 1)
                if (p.balance + amount < 0) {
                  notify("Amount exceeds available balance.")
                  return
                }
                edit({
                  balance: p.balance + amount,
                  tx: [
                    {
                      type: action === "Withdraw" ? "Withdrawal" : "Deposit",
                      event: d.method || "Preview funds",
                      date: today(),
                      amount,
                      status: amount < 0 ? "Pending" : "Paid",
                    },
                    ...p.tx,
                  ],
                })
              }
              set("")
              notify("Preview wallet updated.")
            }}
          >
            {["Bank Transfer", "USDT Wallet"].includes(action) ? (
              <label>
                Method nickname
                <input
                  name="label"
                  required
                  maxLength={40}
                  placeholder="e.g. Primary account"
                />
              </label>
            ) : (
              <>
                <label>
                  Amount (₦)
                  <input
                    name="amount"
                    type="number"
                    min="1"
                    max="99999999"
                    required
                  />
                </label>
                {action === "Withdraw" && (
                  <label>
                    Payout method
                    <select name="method" required>
                      <option value="">Select method</option>
                      {p.methods.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                    {!p.methods.length && (
                      <small>Add a bank or wallet first.</small>
                    )}
                  </label>
                )}
              </>
            )}
            <p>Preview wallet · No money is transferred.</p>
            <div className="db-line">
              <button className="db-gold">Confirm</button>
              <button type="button" onClick={() => set("")}>
                Cancel
              </button>
            </div>
          </form>
        </ArenaDialog>
      )}
      <Panel title="Transaction history">
        <Table
          heads={["Date", "Type", "Tournament / method", "Amount", "Status"]}
          rows={p.tx.map((t) => [
            t.date,
            t.type,
            ["Win", "Entry Fee", "Refund"].includes(t.type) ? (
              <TournamentLink name={t.event} />
            ) : (
              t.event
            ),
            money(t.amount),
            t.status,
          ])}
        />
      </Panel>
    </>
  )
}
export function HostPage({ p, edit, notify }: Props) {
  const [creating, setCreate] = useState(false),
    [id, setId] = useState(""),
    [winner, setWinner] = useState("")
  const navigate = useNavigate()
  const uid = useSession()!.uid
  const [publishing, setPublishing] = useState(false)
  const host = p.hosted.find((h) => h.id === id)
  function update(changes: Partial<Hosted>) {
    edit({
      hosted: p.hosted.map((h) => (h.id === id ? { ...h, ...changes } : h)),
    })
  }
  return (
    <>
      <div className="db-heading">
        <h1>Host Center</h1>
        <button className="db-gold" onClick={() => setCreate(!creating)}>
          {creating ? "Cancel" : "+ Create New Tournament"}
        </button>
      </div>
      <Stats
        items={[
          ["Tournaments hosted", p.hosted.length],
          ["Total players", p.hosted.reduce((n, h) => n + h.players.length, 0)],
          [
            "Total prize paid",
            money(p.hosted.reduce((n, h) => n + (h.paid ? h.prize : 0), 0)),
          ],
        ]}
      />
      {creating && (
        <Panel title="Create tournament">
          <form
            className="db-form"
            onSubmit={async (e) => {
              const d = data(e)
              const error = prizeFormatError(d.prizeFormat, Number(d.max))
              if (error) { notify(error); return }
              const newHost: Hosted = {
                id: crypto.randomUUID(),
                title: d.title.trim(),
                game: d.game,
                fee: +d.fee,
                prize: +d.prize,
                prizeFormat: d.prizeFormat,
                max: +d.max,
                date: d.date,
                rules: d.rules,
                status: "Published",
                pending: [],
                players: [],
                bracket: [],
                winner: "",
                paid: false,
              }
              setPublishing(true)
              try {
                await publishPage(newHost, p.tag)
              } catch (error) {
                notify(
                  error instanceof Error
                    ? error.message
                    : "Could not publish tournament."
                )
                return
              } finally {
                setPublishing(false)
              }
              edit({ hosted: [newHost, ...p.hosted] })
              setCreate(false)
              setId(newHost.id)
              notify("Tournament page published.")
            }}
          >
            <label>
              Tournament name
              <input name="title" required maxLength={80} />
            </label>
            <label>
              Game
              <select name="game">
                {games.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <div className="db-line">
              {[
                ["fee", "Entry fee (₦)", 0],
                ["prize", "Prize pool (₦)", 0],
                ["max", "Max players", 2],
              ].map(([k, l, min]) => (
                <label key={k}>
                  {l}
                  <input type="number" name={String(k)} min={min} required />
                </label>
              ))}
            </div>
            <label>
              Prize format
              <select name="prizeFormat" defaultValue="" required>
                <option value="" disabled>Choose who receives prizes</option>
                {Object.keys(prizePlaces).map(format => <option key={format}>{format}</option>)}
              </select>
            </label>
            <label>
              Date &amp; time
              <input type="datetime-local" name="date" required />
            </label>
            <label>
              Rules
              <textarea name="rules" required />
            </label>
            <button className="db-gold" disabled={publishing}>
              Publish Tournament
            </button>
          </form>
        </Panel>
      )}
      <Panel title="My tournaments">
        <Table
          heads={["Tournament", "Game", "Date", "Players", "Status", ""]}
          rows={p.hosted.map((h) => [
            <Link to={"/dashboard/community/" + hostedId(uid, h.id)}>
              {h.title}
            </Link>,
            h.game,
            h.date.replace("T", " "),
            h.players.length + "/" + h.max,
            h.status,
            <button
              className="db-action"
              onClick={() => {
                setId(h.id)
                setWinner(h.winner)
              }}
            >
              Manage
            </button>,
          ])}
        />
      </Panel>
      {host && (
        <Panel
          title={
            <TournamentLink name={host.title} id={hostedId(uid, host.id)} />
          }
        >
          <p>{host.rules}</p>
          <button
            disabled={publishing}
            onClick={async () => {
              setPublishing(true)
              try {
                const id = await publishPage(host, p.tag)
                notify("Tournament page ready.")
                navigate("/dashboard/community/" + id)
              } catch (error) {
                notify(
                  error instanceof Error
                    ? error.message
                    : "Could not open page."
                )
              } finally {
                setPublishing(false)
              }
            }}
          >
            Open or publish tournament page
          </button>
          <h3>Approve players</h3>
          {!host.pending.length && <p>No pending entrants.</p>}
          {host.pending.map((n) => (
            <div className="db-line" key={n}><GamerTag tag={n}/>
            <button
              disabled={
                !!host.bracket.length || host.players.length >= host.max
              }
              onClick={() =>
                update({
                  pending: host.pending.filter((s) => s !== n),
                  players: [...host.players, n],
                })
              }
            >
              Approve
            </button></div>
          ))}
          <h3>Bracket management</h3>
          <button
            disabled={host.players.length < 2 || !!host.bracket.length}
            onClick={() =>
              update({ bracket: [...host.players], status: "Live" })
            }
          >
            Generate bracket
          </button>
          {host.bracket
            .filter((_, i) => i % 2 === 0)
            .map((n, i) => (
              <p key={n}>
                <GamerTag tag={n}/> vs {host.bracket[i * 2 + 1] ? <GamerTag tag={host.bracket[i * 2 + 1]}/> : "Bye"}
              </p>
            ))}
          <h3>Winner &amp; payout</h3>
          {host.winner ? (
            <p>Winner · <GamerTag tag={host.winner}/></p>
          ) : (
            <div className="db-line">
              <select
                aria-label="Winner"
                value={winner}
                onChange={(e) => setWinner(e.target.value)}
              >
                <option value="">Select winner</option>
                {host.bracket.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <button
                disabled={!host.bracket.includes(winner)}
                onClick={() => update({ winner, status: "Completed" })}
              >
                Announce Winner
              </button>
            </div>
          )}
          <button
            disabled={!host.winner || host.paid}
            onClick={() => {
              update({ paid: true })
              notify("Prize recorded as paid in preview.")
            }}
          >
            {host.paid ? "Prize paid" : "Payout Winners"}
          </button>
        </Panel>
      )}
    </>
  )
}
export function ProfilePage({ p, edit, notify }: Props) {
  const uid = useSession()!.uid
  const [editing, setEditing] = useState(false)
  const networks = ["X", "Discord", "Instagram", "Twitch"]
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>My Profile</h1>
        <button type="button" className="db-action" onClick={() => setEditing(true)}>Edit Profile</button>
      </div>
      <PlayerDetails id={uid} p={playerSummary(p)} />
      <Link className="db-action" to="/dashboard/players">Browse players</Link>
      {editing && (
        <ArenaDialog title="Edit Profile" close={() => setEditing(false)}>
        <form
          className="db-form"
          onSubmit={(e) => {
            e.preventDefault()
            const d = new FormData(e.currentTarget)
            const tag = String(d.get("tag")).trim()
            if (!tag) {
              notify("Enter a gamer tag.")
              return
            }
            edit({
              tag,
              bio: String(d.get("bio")),
              role: String(d.get("role")),
              games: d.getAll("games").map(String),
              socials: networks.map((k) =>
                String(d.get(k))
              ),
            })
            setEditing(false)
            notify("Profile saved.")
          }}
        >
          <div className="grid gap-4">
            <label>
              Gamer tag
              <input pattern={".*\\S.*"} title="Enter a gamer tag with at least one visible character" name="tag" defaultValue={p.tag} maxLength={32} required />
            </label>
            <label>
              Bio
              <textarea name="bio" defaultValue={p.bio} />
            </label>
            <h3>Games I play</h3>
            <div className="db-chips">
              {games.map((g) => (
                <label key={g}>
                  <input
                    type="checkbox"
                    name="games"
                    value={g}
                    defaultChecked={p.games.includes(g)}
                  />
                  {g}
                </label>
              ))}
            </div>
            <label>
              My role
              <select name="role" defaultValue={p.role}>
                {["Combatant", "Hunter", "Alchemist", "Explorer", "Escort"].map(
                  (r) => (
                    <option key={r}>{r}</option>
                  )
                )}
              </select>
            </label>
            <div className="db-social">
              {networks.map((n, i) => (
                <label key={n}>
                  {n}
                  <input
                    name={n}
                    type="url"
                    placeholder="https://"
                    defaultValue={p.socials[i]}
                  />
                </label>
              ))}
            </div>
          </div>
          <div className="db-line">
            <button type="submit" className="db-gold">Save Changes</button>
            <button type="button" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
        </ArenaDialog>
      )}
    </>
  )
}
export function SupportPage({ p, edit, notify }: Props) {
  const nav = useNavigate()
  return (
    <>
      <h1>Support &amp; Settings</h1>
      <div className="db-two">
        <Panel title="Common questions">
          {[
            [
              "How do I join?",
              "Browse tournaments, check the rules and select Register.",
            ],
            [
              "How do I get paid?",
              "Verified prizes appear in the wallet. Add a payout method to request a withdrawal.",
            ],
            [
              "How do I report cheating?",
              "Include the tournament name, opponent and evidence in a support ticket.",
            ],
            [
              "Can I host my own?",
              "Open Host Center and choose Create New Tournament.",
            ],
            [
              "Do I need a wallet?",
              "Web3 events require a compatible wallet. Other events accept standard entry.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </Panel>
        <Panel title="Support ticket">
          <form
            className="db-form"
            onSubmit={(e) => {
              const form = e.currentTarget
              const d = data(e)
              edit({ tickets: [...p.tickets, d.subject + " — " + d.message] })
              form.reset()
              notify("Ticket saved locally in preview.")
            }}
          >
            <label>
              Subject
              <input name="subject" required />
            </label>
            <label>
              Message
              <textarea name="message" required />
            </label>
            <button className="db-gold">Submit Ticket</button>
          </form>
          <small>{p.tickets.length} local tickets</small>
        </Panel>
      </div>
      <Panel title="Notification preferences">
        {["Match reminders", "Payout alerts", "New tournaments"].map((n, i) => (
          <label className="db-toggle" key={n}>
            {n}
            <input
              type="checkbox"
              role="switch"
              checked={p.prefs[i]}
              onChange={() =>
                edit({ prefs: p.prefs.map((v, j) => (j === i ? !v : v)) })
              }
            />
          </label>
        ))}
      </Panel>
      <div className="db-line">
        <button
          onClick={async () => {
            if (!auth?.currentUser?.email) {
              notify("Password changes require a connected Firebase account.")
              return
            }
            try {
              await sendPasswordResetEmail(auth, auth.currentUser.email)
              notify("Password reset email sent.")
            } catch {
              notify("Password reset could not be sent.")
            }
          }}
        >
          Change Password
        </button>
        <button
          onClick={async () => {
            try {
              if (auth) await signOut(auth)
              nav("/", { replace: true })
            } catch {
              notify("Log out failed. Please try again.")
            }
          }}
        >
          Log Out
        </button>
      </div>
    </>
  )
}

