import { auth } from "@/lib/firebase"
import { writeBatch } from "@firebase/firestore"
import { database, documentAt, useDocument } from "@/lib/firestore"
import { useSession } from "@/lib/session"
import type { JoinRequest } from "@/components/JoinRequests"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import "./tournament-cards.css"
import type { CatalogTournament } from "@/lib/tournament-catalog"
import { TournamentLink } from "@/components/TournamentLink"
import { useState, type ReactNode } from "react"
import { Link } from "react-router"

import { money, type Player, type Edit } from "./data"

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
}: Props & { event: CatalogTournament }) {
  const status = e.status,
    joined = p.joined.includes(e.title)
  const remaining = Math.max(0, e.max - e.filled)
  return (
    <article className="arena-event">
      <Card>
        <div className="arena-event-art">
          <img loading="lazy" src={e.image} alt=""/>
          <span data-live={status === "Live Now"}>{status}</span>
        </div>
        <CardContent className="arena-event-body">
          <header><small>{e.game} · {e.mode} · {e.format}</small><h3><TournamentLink id={e.id} name={e.title}/></h3></header>
          <dl>
            <div><dt>Prize pool</dt><dd className="arena-event-prize">{e.prize}</dd></div>
            <div><dt>Entry fee</dt><dd>{e.fee ? money(e.fee) : "Free"}</dd></div>
            <div><dt>Slots left</dt><dd>{remaining} of {e.max}</dd></div>
            <div><dt>Start time</dt><dd>{e.time}</dd></div>
          </dl>
        {joined ? (
          <Link className="db-action" to="/dashboard/matches">
            View match →
          </Link>
        ) : status !== "Upcoming" || e.owner === auth?.currentUser?.uid ? (
          <TournamentLink id={e.id} name={e.title}>View tournament</TournamentLink>
        ) : (
          <JoinButton p={p} edit={edit} notify={notify} seriesId={e.id} title={e.title} fee={e.fee} closed={!remaining} label="Request to join" />
        )}
        </CardContent>
      </Card>
    </article>
  )
}

export function JoinButton({ p, edit, notify, title, fee, closed, label, seriesId }: Props & {
  title: string; fee: number; closed: boolean; label: string; seriesId: string
}) {
  const [busy, setBusy] = useState(false)
  const uid = useSession()!.uid
  const id = seriesId
  const path = "arenaSeries/" + id + "/registrations/" + uid
  const request = useDocument<JoinRequest>(path)
  const state = request.value?.status
  const joined = p.joined.includes(title)
  async function join() {
    if (joined || (closed && state !== "approved") || busy) return
    if (fee > 0) return notify("Paid entries are unavailable until payments are connected.")
    setBusy(true)
    try {
      if (state !== "approved") {
        if (!database) throw Error("Firebase unavailable")
        const batch = writeBatch(database)
        batch.set(documentAt(path), {tag: p.tag, title, fee, status: "pending"})
        batch.set(documentAt("arenaPlayerWorkspaces/" + uid + "/joinRequests/" + id), {active:true})
        await batch.commit()
        notify("Join request sent to the tournament creator.")
        return
      }
      const saved = await edit({
        joined: [...p.joined, title],
        joinTimes: { ...p.joinTimes, [title]: Date.now() },

      }, id)
      if (saved) notify("Registered for " + title)
    } catch { notify("Could not submit the join request. Please retry.") } finally { setBusy(false) }
  }
  return <Button className="arena-register" disabled={fee > 0 || joined || (closed && state !== "approved") || busy || request.loading || !!request.error || state === "pending" || state === "declined"} onClick={join}>
    {joined ? "Joined" : fee > 0 ? "Paid entry unavailable" : busy ? "Saving…" : request.error ? "Registration unavailable" : state === "approved" ? "Confirm approved entry" : state === "pending" ? "Awaiting creator approval" : state === "declined" ? "Request declined" : closed ? "Registration closed" : label}
  </Button>
}
