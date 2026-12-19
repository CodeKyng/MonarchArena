import { TournamentGameFields } from "@/components/TournamentGameFields"
import { launchGame, validSetup } from "@/lib/game-formats"
import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { Flag, Plus, Search, Trophy, Users } from "lucide-react"
import { ArenaDialog } from "@/components/ArenaDialog"
import { GamerTag } from "@/components/GamerTag"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { JoinRequests } from "@/components/JoinRequests"
import { useRecords } from "@/lib/firestore"
import { hostedId, publishPage } from "@/lib/community"
import { prizeFormatError, prizePlaces } from "@/lib/prizeFormat"
import { useSession } from "@/lib/session"
import { data } from "./form-data"
import { money, type Hosted } from "./data"
import type { Props } from "./dashboard-parts"
import "./host.css"

function round(players: string[]) {
  return {
    players,
    victors: players
      .filter((_, i) => i % 2 === 0)
      .map((name, i) => (players[i * 2 + 1] ? "" : name)),
  }
}

export function HostPage({ p, edit, notify }: Props) {
  const uid = useSession()!.uid
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [selected, select] = useState("")
  const [query, search] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const host = p.hosted.find((h) => h.id === selected)
  const registrations = useRecords<{tag: string}>(host ? "arenaSeries/" + hostedId(uid, host.id) + "/registrations" : "")
  const pending = host ? [...new Set([...host.pending, ...Object.values(registrations.records).filter(entry => !("status" in entry)).map(entry => entry.tag)])]
    .filter(tag => !host.players.includes(tag) && !host.declined?.includes(tag)) : []
  const rows = p.hosted.filter((h) =>
    launchGame(h.game) && (h.title + " " + h.game).toLowerCase().includes(query.trim().toLowerCase())
  )
  const rounds =
    host?.rounds ?? (host?.bracket.length ? [round(host.bracket)] : [])
  const current = rounds.at(-1)
  const champion = current?.victors.length === 1 ? current.victors[0] : ""
  const places = prizePlaces[host?.prizeFormat ?? "Winner takes all"] ?? 1
  const metrics = [
    { label: "Tournaments hosted", value: p.hosted.length, icon: Flag },
    {
      label: "Total players",
      value: p.hosted.reduce((n, h) => n + h.players.length, 0),
      icon: Users,
    },
    {
      label: "Prizes awarded",
      value: money(p.hosted.reduce((n, h) => n + (h.placements ?? []).reduce((sum, placement) => sum + placement.amount, 0), 0)),
      icon: Trophy,
    },
  ]
  async function save(changes: Partial<Hosted>) {
    if (!host || busy) return false
    setBusy(true)
    setError("")
    try {
      return await edit({
        hosted: p.hosted.map((h) =>
          h.id === host.id ? { ...h, ...changes } : h
        ),
      })
    } finally {
      setBusy(false)
    }
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    const f = data(e)
    if (busy) return
    const issue = prizeFormatError(f.prizeFormat, Number(f.max))
    if (!validSetup(f.game, f.mode, f.format)) return setError("Choose a game, mode and match format.")
    if (issue || !f.title.trim() || !f.rules.trim())
      return setError(issue || "Enter a tournament name and rules.")
    const entry: Hosted = {
      id: crypto.randomUUID(),
      title: f.title.trim(),
      game: f.game,
      mode: f.mode,
      format: f.format,
      date: f.date,
      fee: +f.fee,
      prize: +f.prize,
      max: +f.max,
      rules: f.rules.trim(),
      prizeFormat: f.prizeFormat,
      status: "Published",
      players: [],
      pending: [],
      bracket: [],
      winner: "",
      paid: false,
    }
    setBusy(true)
    setError("")
    try {
      await publishPage(entry, p.tag, p.hosted)
      select(entry.id)
      search("")
      setCreating(false)
      notify("Tournament published.")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not publish tournament."
      )
    } finally {
      setBusy(false)
    }
  }
  async function announce(e: FormEvent<HTMLFormElement>) {
    const f = data(e)
    if (!host || !(host.winner || champion)) return
    const placements = Array.from({ length: places }, (_, i) => ({
      player: i === 0 ? host.winner || champion : f["place" + i],
      amount: places === 1 ? host.prize : Number(f["amount" + i]),
    }))
    if (
      placements.some((v) => !host.bracket.includes(v.player)) ||
      new Set(placements.map((v) => v.player)).size !== places
    )
      return setError("Choose a different bracket player for each place.")
    if (
      placements.some((v) => !Number.isSafeInteger(v.amount) || v.amount < 0) ||
      placements.reduce((sum, v) => sum + v.amount, 0) !== host.prize
    )
      return setError("Prize amounts must add up to the prize pool.")
    await save({
      placements,
      winner: placements[0].player,
      status: "Completed",
    })
  }
  return (
    <section className="arena-host">
      <header className="host-heading">
        <h1>Host Center</h1>
        <Button
          onClick={() => {
            setError("")
            setCreating(true)
          }}
        >
          <Plus /> Create Tournament
        </Button>
      </header>
      <div className="host-stats">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent>
              <Icon />
              <span>{label}</span>
              <strong>{value}</strong>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>My tournaments</CardTitle>
        </CardHeader>
        <CardContent>
          <label className="host-search">
            <Search size={16} />
            <Input
              type="search"
              aria-label="Search your tournaments"
              placeholder="Search by tournament or game"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {rows.length ? (
            <Table aria-label="My tournaments">
              <TableHeader>
                <TableRow>
                  {[
                    "Tournament",
                    "Game",
                    "Start date",
                    "Players",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>
                      <Link to={"/dashboard/community/" + hostedId(uid, h.id)}>
                        {h.title}
                      </Link>
                    </TableCell>
                    <TableCell>{h.game}</TableCell>
                    <TableCell>{h.date.replace("T", " ")}</TableCell>
                    <TableCell>
                      {h.players.length}/{h.max}
                    </TableCell>
                    <TableCell>{h.status}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          setError("")
                          select(h.id)
                        }}
                      >
                        Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p>
              {query
                ? "No matching tournaments."
                : "No tournaments hosted yet."}
            </p>
          )}
        </CardContent>
      </Card>
      {creating && (
        <ArenaDialog
          title="Create Tournament"
          close={() => {
            if (!busy) {
              setCreating(false)
              setError("")
            }
          }}
        >
          <form onSubmit={create}>
            <label>
              Tournament name
              <Input name="title" required maxLength={80} />
            </label>
            <TournamentGameFields />
            <div className="host-fields">
              {[
                ["fee", "Entry fee (₦)", 0],
                ["prize", "Prize pool (₦)", 0],
                ["max", "Max players", 2],
              ].map(([key, label, min]) => (
                <label key={key}>
                  {label}
                  <Input
                    name={String(key)}
                    type="number"
                    step="1"
                    required
                    min={min}
                  />
                </label>
              ))}
            </div>
            <label>
              Prize format
              <select name="prizeFormat" defaultValue="" required>
                <option value="" disabled>
                  Choose who receives prizes
                </option>
                {Object.keys(prizePlaces).map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              Start date and time
              <Input name="date" type="datetime-local" required />
            </label>
            <label>
              Rules
              <textarea name="rules" required maxLength={2000} />
            </label>
            {error && <p role="alert">{error}</p>}
            <div className="db-line">
              <Button type="submit" disabled={busy}>
                {busy ? "Publishing…" : "Publish Tournament"}
              </Button>
              <Button
                type="button"
                disabled={busy}
                onClick={() => {
                  setCreating(false)
                  setError("")
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </ArenaDialog>
      )}
      {host && (
        <Card key={host.id}>
          <CardHeader>
            <CardTitle>
              <Link to={"/dashboard/community/" + hostedId(uid, host.id)}>
                {host.title}
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="host-management">
            <p>
              {[launchGame(host.game), host.mode, host.format].filter(Boolean).join(" · ")} · {host.prizeFormat ?? "Winner takes all"} ·{" "}
              {money(host.prize)} prize pool
            </p>
            <p>{host.rules}</p>
            <Button
              variant="outline"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  const id = await publishPage(host, p.tag)
                  navigate("/dashboard/community/" + id)
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : "Could not open page."
                  )
                } finally {
                  setBusy(false)
                }
              }}
            >
              Open tournament page
            </Button>
            <section>
              <JoinRequests id={hostedId(uid, host.id)} hostId={host.id} />
              <h3>Players</h3>
              <p>
                {host.players.length} approved · {pending.length} pending
              </p>
              {host.players.map((name) => (
                <p key={name}>
                  <GamerTag tag={name} />
                </p>
              ))}
              {pending.map((name) => (
                <div key={name} className="host-line">
                  <GamerTag tag={name} />
                  <Button
                    size="sm"
                    disabled={
                      busy ||
                      !!host.bracket.length ||
                      host.players.length >= host.max
                    }
                    onClick={() =>
                      save({
                        players: [...host.players, name],
                        pending: host.pending.filter((n) => n !== name),
                      })
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy || !!host.bracket.length}
                    onClick={() =>
                      save({ pending: host.pending.filter((n) => n !== name), declined: [...(host.declined ?? []), name] })
                    }
                  >
                    Decline
                  </Button>
                </div>
              ))}
            </section>
            <section>
              <h3>Bracket</h3>
              {!current && (
                <>
                  <p>
                    Approve at least {Math.max(2, places)} players to start.
                  </p>
                  <Button
                    disabled={busy || host.players.length < Math.max(2, places)}
                    onClick={() =>
                      save({
                        bracket: [...host.players],
                        rounds: [round(host.players)],
                        status: "Live",
                      })
                    }
                  >
                    Generate bracket
                  </Button>
                </>
              )}
              {rounds.map((r, index) => (
                <div className="host-round" key={index}>
                  <h4>Round {index + 1}</h4>
                  {r.victors.map((v, i) => {
                    const pair = r.players.slice(i * 2, i * 2 + 2)
                    return (
                      <div key={i} className="host-line">
                        <span>
                          <GamerTag tag={pair[0]} /> vs.{" "}
                          {pair[1] ? <GamerTag tag={pair[1]} /> : "Bye"}
                        </span>
                        {v ? (
                          <strong>
                            Advanced · <GamerTag tag={v} />
                          </strong>
                        ) : (
                          !host.winner &&
                          index === rounds.length - 1 && (
                            <select
                              aria-label={`Winner of ${pair.join(" vs. ")}`}
                              value=""
                              disabled={busy}
                              onChange={(e) => {
                                const victors = [...r.victors]
                                victors[i] = e.target.value
                                void save({
                                  rounds: [
                                    ...rounds.slice(0, -1),
                                    { ...r, victors },
                                  ],
                                })
                              }}
                            >
                              <option value="" disabled>
                                Select winner
                              </option>
                              {pair.map((n) => (
                                <option key={n}>{n}</option>
                              ))}
                            </select>
                          )
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
              {current && current.victors.length > 1 && !host.winner && (
                <Button
                  disabled={busy || current.victors.some((v) => !v)}
                  onClick={() =>
                    save({ rounds: [...rounds, round(current.victors)] })
                  }
                >
                  Generate next round
                </Button>
              )}
            </section>
            <section>
              <h3>Winners &amp; payouts</h3>
              {host.placements?.length ||
              (host.winner && (places === 1 || host.paid)) ? (
                <>
                  <ol>
                    {(
                      host.placements ?? [
                        { player: host.winner, amount: host.prize },
                      ]
                    ).map((v, i) => (
                      <li key={v.player}>
                        #{i + 1} · <GamerTag tag={v.player} /> ·{" "}
                        {money(v.amount)}
                      </li>
                    ))}
                  </ol>
                  <p>Prize allocations recorded.</p>
                </>
              ) : !(host.winner || champion) ? (
                <p>Record the final match result to announce the winners.</p>
              ) : (
                <form onSubmit={announce}>
                  <p>
                    Champion · <GamerTag tag={host.winner || champion} />
                  </p>
                  {Array.from({ length: places }, (_, i) => (
                    <div className="host-line" key={i}>
                      {i > 0 && (
                        <label>
                          Place {i + 1}
                          <select name={"place" + i} required defaultValue="">
                            <option disabled value="">
                              Select player
                            </option>
                            {host.bracket
                              .filter((n) => n !== (host.winner || champion))
                              .map((n) => (
                                <option key={n}>{n}</option>
                              ))}
                          </select>
                        </label>
                      )}
                      {places > 1 && (
                        <label>
                          Place {i + 1} prize (₦)
                          <Input
                            type="number"
                            name={"amount" + i}
                            min="0"
                            step="1"
                            required
                          />
                        </label>
                      )}
                    </div>
                  ))}
                  <Button type="submit" disabled={busy}>
                    Announce winners
                  </Button>
                </form>
              )}
            </section>
            {error && !creating && <p role="alert">{error}</p>}
          </CardContent>
        </Card>
      )}
    </section>
  )
}
