import { useSession } from "@/lib/session"
import { TournamentGameFields } from "@/components/TournamentGameFields"
import { launchGames, launchGame, validSetup } from "@/lib/game-formats"
import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router"
import { Plus, Search, Star } from "lucide-react"
import { ArenaDialog } from "@/components/ArenaDialog"
import { GamerTag } from "@/components/GamerTag"
import { JoinRequests } from "@/components/JoinRequests"
import { seriesFor, TournamentLink } from "@/components/TournamentLink"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { prizeFormatError, prizePlaces } from "@/lib/prizeFormat"
import { money, type Store, type Tournament } from "./model"
import { Badge, type Ask } from "./ui"
import { showTournament } from "./tournament-details"
import "./manage-tournaments.css"

const statuses = [
  "Live",
  "Upcoming",
  "Pending Approval",
  "Completed",
  "Rejected",
  "Cancelled",
]
type Commit = (message: string, apply: (s: Store) => void) => Promise<boolean>

export function ManageTournaments({
  s,
  change,
  ask,
}: {
  s: Store
  change: Commit
  ask: Ask
}) {
  const user = useSession()
  const [params, setParams] = useSearchParams()
  const [review, setReview] = useState<Tournament | null>(null)
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const q = params.get("q") ?? ""
  const game = params.get("game") ?? ""
  const status = params.get("status") ?? ""
  const gameOptions = launchGames
  const results = s.tournaments.filter(
    (t) =>
      launchGame(t.game) && (!game || launchGame(t.game) === game) &&
      (!status || t.status === status) &&
      (t.name + " " + t.host).toLowerCase().includes(q.trim().toLowerCase())
  )
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const fields = new FormData(e.currentTarget)
    const field = (key: string) => String(fields.get(key) ?? "").trim()
    const max = Number(field("max")),
      prize = Number(field("prize")),
      name = field("name")
    const issue = prizeFormatError(field("prizeFormat"), max)
    if (
      issue ||
      !name ||
      !validSetup(field("game"), field("mode"), field("format")) ||
      !Number.isSafeInteger(max) ||
      max < 2 ||
      max > s.maxPlayers ||
      !Number.isSafeInteger(prize) ||
      prize < 0
    ) {
      setError(issue || "Check the name, game, player limit and prize pool.")
      return
    }
    const entry: Tournament = {
      id: crypto.randomUUID(),
      name,
      host: user?.displayName || user?.email?.split("@")[0] || "MonarchArena",
      game: field("game"),
      mode: field("mode"),
      format: field("format"),
      prize: money(prize),
      prizeFormat: field("prizeFormat"),
      players: 0,
      max,
      date: field("date"),
      status: "Upcoming",
      featured: false,
    }
    setBusy(true)
    setError("")
    try {
      if (
        await change("Created " + name, (d) => {
          d.tournaments.unshift(entry)
        })
      ) {
        setCreating(false)
        setParams({}, { replace: true })
      } else
        setError(
          "Could not save this tournament. Review the details and retry."
        )
    } finally {
      setBusy(false)
    }
  }
  function moderate(
    t: Tournament,
    next: "Upcoming" | "Rejected" | "Cancelled"
  ) {
    const apply = () => {
      void change(t.name + " · " + next, (d) => {
        const row = d.tournaments.find((item) => item.id === t.id)
        if (!row || row.status !== t.status)
          throw Error("Tournament status changed. Review and retry.")
        row.status = next
        if (next !== "Upcoming") row.featured = false
      })
    }
    if (next === "Upcoming") {
      apply()
      return
    }
    const verb = next === "Rejected" ? "Reject" : "Cancel"
    ask({
      title: verb + " " + t.name + "?",
      button: verb + " tournament",
      danger: true,
      submit: apply,
    })
  }
  return (
    <div className="manage-tourneys">
      <div className="ad-heading">
        <h1>Manage tournaments</h1>
        <Button
          className="primary"
          onClick={() => {
            setError("")
            setCreating(true)
          }}
        >
          <Plus /> Create tournament
        </Button>
      </div>
      <Card>
        <CardContent>
          <div className="tourneys-filters">
            <label>
              Search
              <div>
                <Search size={16} aria-hidden="true" />
                <Input
                  type="search"
                  placeholder="Tournament or host"
                  value={q}
                  onChange={(e) => filter("q", e.target.value)}
                />
              </div>
            </label>
            <label>
              Game
              <select
                value={game}
                onChange={(e) => filter("game", e.target.value)}
              >
                <option value="">All games</option>
                {gameOptions.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select
                value={status}
                onChange={(e) => filter("status", e.target.value)}
              >
                <option value="">All statuses</option>
                {statuses.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <p role="status">
            {results.length}{" "}
            {results.length === 1 ? "tournament" : "tournaments"}
          </p>
          {results.length ? (
            <Table aria-label="Manage tournaments">
              <TableHeader>
                <TableRow>
                  {[
                    "Tournament",
                    "Host",
                    "Game",
                    "Prize pool",
                    "Players",
                    "Date",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <TableHead scope="col" key={h}>
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((t) => {
                  const pending = t.status === "Pending Approval",
                    active = ["Upcoming", "Live"].includes(t.status)
                  return (
                    <TableRow key={t.id}>
                      <TableCell>
                        <TournamentLink name={t.name} tournament={t} />
                        {t.featured && (
                          <Star
                            className="tourneys-star"
                            aria-label="Featured"
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <GamerTag tag={t.host} />
                      </TableCell>
                      <TableCell>{t.game}</TableCell>
                      <TableCell>{t.prize}</TableCell>
                      <TableCell>
                        {t.players}/{t.max}
                      </TableCell>
                      <TableCell>{t.date}</TableCell>
                      <TableCell>
                        <Badge v={t.status} />
                      </TableCell>
                      <TableCell>
                        <div className="tourneys-actions">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => showTournament(t, ask)}
                          >
                            View
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setReview(t)}>Join requests</Button>
                          {pending && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => moderate(t, "Upcoming")}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="danger"
                                onClick={() => moderate(t, "Rejected")}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {active && (
                            <Button
                              size="sm"
                              variant="outline"
                              aria-pressed={t.featured}
                              onClick={() =>
                                void change(
                                  (t.featured ? "Unfeatured " : "Featured ") +
                                    t.name,
                                  (d) => {
                                    const row = d.tournaments.find(
                                      (item) => item.id === t.id
                                    )
                                    if (
                                      !row ||
                                      !["Upcoming", "Live"].includes(row.status)
                                    )
                                      throw Error(
                                        "Only live or upcoming tournaments can be featured."
                                      )
                                    row.featured = !t.featured
                                  }
                                )
                              }
                            >
                              {t.featured ? "Unfeature" : "Feature"}
                            </Button>
                          )}
                          {(pending || active) && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="danger"
                              onClick={() => moderate(t, "Cancelled")}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          ) : (
            <div>
              <p>No tournaments match this view.</p>
              {(game || status || q) && (
                <Button
                  variant="outline"
                  onClick={() => setParams({}, { replace: true })}
                >
                  Clear filters
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      {review && <ArenaDialog title={review.name} close={() => setReview(null)}><JoinRequests id={seriesFor(review)} capacity={review.max - review.players} /></ArenaDialog>}
      {creating && (
        <ArenaDialog
          title="Create tournament as admin"
          close={() => {
            if (!busy) setCreating(false)
          }}
        >
          <form onSubmit={create}>
            <label>
              Tournament name
              <Input name="name" required maxLength={120} />
            </label>
            <TournamentGameFields />
            <label>
              Prize pool (₦)
              <Input type="number" name="prize" min="0" step="1" required />
            </label>
            <label>
              Player limit
              <Input
                type="number"
                name="max"
                min="2"
                max={s.maxPlayers}
                step="1"
                required
              />
            </label>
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
              Start date
              <Input type="date" name="date" required />
            </label>
            {error && <p role="alert">{error}</p>}
            <div className="ad-actions">
              <Button
                variant="outline"
                type="button"
                disabled={busy}
                onClick={() => setCreating(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Creating…" : "Create tournament"}
              </Button>
            </div>
          </form>
        </ArenaDialog>
      )}
    </div>
  )
}
