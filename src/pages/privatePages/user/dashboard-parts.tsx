import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import "./tournament-cards.css"
import { GamerTag } from "@/components/GamerTag"
import { TournamentLink } from "@/components/TournamentLink"
import { type ReactNode } from "react"
import { Link } from "react-router"
import { events } from "@/lib/tournaments"
import { money, statuses, today, type Player, type Edit } from "./data"

export function Panel({
  title,
  children,
}: {
  title: ReactNode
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
export function Experience() {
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
export function Checkin({ title, p, edit }: Props & { title: string }) {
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
export function EventCard({
  event: e,
  p,
  edit,
  notify,
}: Props & { event: (typeof events)[number] }) {
  const status = statuses[events.indexOf(e)],
    joined = p.joined.includes(e.title)
  const remaining = Math.max(0, e.max - e.filled - Number(joined))
  return (
    <article className="arena-event">
      <Card>
        <div className="arena-event-art">
          <img loading="lazy" src={e.image} alt=""/>
          <span data-live={status === "Live Now"}>{status}</span>
        </div>
        <CardContent className="arena-event-body">
          <header><small>{e.game}</small><h3><TournamentLink name={e.title}/></h3></header>
          <dl>
            <div><dt>Prize pool</dt><dd className="arena-event-prize">{e.prize}</dd></div>
            <div><dt>Entry fee</dt><dd>{e.fee ? money(e.fee) : "Free"}</dd></div>
            <div><dt>Slots left</dt><dd>{remaining} of {e.max}</dd></div>
            <div><dt>Start time</dt><dd>{e.time} WAT</dd></div>
          </dl>
        {joined ? (
          <Link className="db-action" to="/dashboard/matches">
            View match →
          </Link>
        ) : status === "Past" ? (
          <details>
            <summary>View result</summary>
            <p>
              Champion · <GamerTag tag="RookNine" />
            </p>
          </details>
        ) : (
          <Button
            className="arena-register" disabled={!remaining}
            onClick={() => {
              if (p.balance < e.fee) {
                notify("Insufficient preview balance.")
                return
              }
              edit({
                joined: [...p.joined, e.title],
                joinTimes: { ...p.joinTimes, [e.title]: Date.now() },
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
            {remaining ? "Register" : "Tournament full"}
          </Button>
        )}
        </CardContent>
      </Card>
    </article>
  )
}
