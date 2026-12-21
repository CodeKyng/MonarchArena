import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router"
import { MoreHorizontal, Search } from "lucide-react"
import { ArenaDialog } from "@/components/ArenaDialog"
import { TournamentLink } from "@/components/TournamentLink"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { money, ranks, type Store } from "./model"
import { Badge } from "./ui"
import "./players-page.css"

type Player = Store["users"][number]
type Action = "Details" | "Suspend" | "Ban" | "Reset rank"
type Commit = (
  message: string,
  apply: (draft: Store) => void
) => Promise<boolean>

export function PlayersPage({ s, change }: { s: Store; change: Commit }) {
  const [params, setParams] = useSearchParams()
  const [dialog, setDialog] = useState<{ tag: string; action: Action } | null>(
    null
  )
  const [menuTag, setMenuTag] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const q = params.get("q") ?? "",
    rank = params.get("rank") ?? "",
    status = params.get("status") ?? ""
  const term = q.trim().toLowerCase()
  const list = s.users.filter(
    (u) =>
      (!rank || rank === u.rank) &&
      (!status || status === u.status) &&
      [u.tag, u.email, u.wallet].some((value) =>
        value.toLowerCase().includes(term)
      )
  )
  const selected = dialog && s.users.find((u) => u.tag === dialog.tag)
  const payouts = selected
    ? s.payments.filter(
        (t) =>
          t.player === selected.tag &&
          ["Withdrawal", "Win", "Refund"].includes(t.type)
      )
    : []
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  function open(player: Player, action: Action) {
    setError("")
    setMenuTag(null)
    setDialog({ tag: player.tag, action })
  }
  function close() {
    if (!saving) setDialog(null)
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selected || !dialog || dialog.action === "Details" || saving) return
    const { tag, action } = dialog
    const reason = String(
      new FormData(e.currentTarget).get("reason") ?? ""
    ).trim()
    if (action === "Ban" && !reason) {
      setError("Enter a reason for the ban.")
      return
    }
    setSaving(true)
    setError("")
    try {
      const saved = await change(
        {
          Ban: "Banned ",
          Suspend: "Suspended ",
          "Reset rank": "Reset rank for ",
        }[action] + tag,
        (d) => {
          const player = d.users.find((u) => u.tag === tag)
          if (
            !player ||
            player.rank !== selected.rank ||
            player.status !== selected.status
          )
            throw Error("Player changed. Review and retry.")
          if (action === "Suspend" && player.status === "Active")
            player.status = "Suspended"
          else if (action === "Ban" && player.status !== "Banned") {
            player.status = "Banned"
            player.reason = reason
          } else if (action === "Reset rank" && player.rank !== "Rookie")
            player.rank = "Rookie"
          else throw Error("This action is no longer available.")
        }
      )
      if (saved) setDialog(null)
      else setError("Could not save the change. Review the player and retry.")
    } finally {
      setSaving(false)
    }
  }

  function PlayerMenu({ player }: { player: Player }) {
    return (
      <Popover
        open={menuTag === player.tag}
        onOpenChange={(open) => setMenuTag(open ? player.tag : null)}
      >
        <PopoverTrigger
          render={
            <Button
              size="sm"
              variant="ghost"
              className="player-menu-trigger"
              aria-label={`Actions for ${player.tag}`}
            />
          }
        >
          <MoreHorizontal size={16} />
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={6} className="player-menu">
          <button type="button" onClick={() => open(player, "Details")}>
            View details
          </button>
          {player.status === "Active" && (
            <button type="button" onClick={() => open(player, "Suspend")}>
              Suspend
            </button>
          )}
          {player.status !== "Banned" && (
            <button
              type="button"
              className="danger"
              onClick={() => open(player, "Ban")}
            >
              Ban
            </button>
          )}
          <button
            type="button"
            disabled={player.rank === "Rookie"}
            onClick={() => open(player, "Reset rank")}
          >
            Reset rank
          </button>
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <div className="admin-players">
      <h1>Players &amp; Users</h1>
      <Card>
        <CardContent>
          <div className="player-admin-filters">
            <label>
              Search players
              <div className="player-search">
                <Search size={16} aria-hidden="true" />
                <Input
                  type="search"
                  placeholder="Gamer tag, email or wallet"
                  value={q}
                  onChange={(e) => filter("q", e.target.value)}
                  className="player-search-input"
                />
              </div>
            </label>
            <label>
              Rank
              <select
                value={rank}
                onChange={(e) => filter("rank", e.target.value)}
              >
                <option value="">All ranks</option>
                {ranks.map((r) => (
                  <option key={r}>{r}</option>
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
                {["Active", "Suspended", "Banned"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <p role="status" className="player-count">
            {list.length} {list.length === 1 ? "player" : "players"}
          </p>
          {list.length ? (
            <Table aria-label="Players and users" className="player-table">
              <TableHeader>
                <TableRow>
                  {[
                    "Gamer tag",
                    "Email",
                    "Rank",
                    "Wins",
                    "Total winnings",
                    "Joined",
                    "Status",
                    "",
                  ].map((h) => (
                    <TableHead key={h || "actions"} scope="col">
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((u) => (
                  <TableRow key={u.tag}>
                    <TableCell>
                      <span className="ad-person player-tag">
                        <i aria-hidden="true">{u.tag.slice(0, 2)}</i>
                        <button
                          type="button"
                          className="player-tag-btn"
                          onClick={() => open(u, "Details")}
                        >
                          {u.tag}
                        </button>
                      </span>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.rank}</TableCell>
                    <TableCell>{u.wins}</TableCell>
                    <TableCell>{money(u.earned)}</TableCell>
                    <TableCell>{u.joined}</TableCell>
                    <TableCell>
                      <Badge v={u.status} />
                    </TableCell>
                    <TableCell className="player-actions-cell">
                      <PlayerMenu player={u} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <>
              <p>No players match this view.</p>
              {(q || rank || status) && (
                <Button
                  variant="outline"
                  onClick={() => setParams({}, { replace: true })}
                >
                  Clear filters
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>
      {dialog && selected && (
        <ArenaDialog
          key={dialog.action + selected.tag}
          title={
            dialog.action === "Details"
              ? selected.tag + " · Player details"
              : dialog.action === "Reset rank"
                ? "Reset " + selected.tag + " to Rookie?"
                : dialog.action + " " + selected.tag + "?"
          }
          close={close}
        >
          {dialog.action === "Details" ? (
            <div className="player-admin-detail">
              <Badge v={selected.status} />
              <dl>
                {[
                  ["Email", selected.email],
                  ["Wallet", selected.wallet],
                  ["Rank", selected.rank],
                  ["Joined", selected.joined],
                  ["Winnings", money(selected.earned)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              {selected.reason && <p>Ban reason · {selected.reason}</p>}
              <section>
                <h3>Match history</h3>
                <p>{selected.wins} recorded wins</p>
              </section>
              <section>
                <h3>Tournament history</h3>
                <TournamentLink name={selected.event} />
              </section>
              <section>
                <h3>Payout history</h3>
                {payouts.length ? (
                  <ul>
                    {payouts.map((t) => (
                      <li key={t.id}>
                        {t.date} · {t.type} · {money(t.amount)} · {t.status}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No payouts recorded.</p>
                )}
              </section>
              <div className="player-detail-actions">
                {selected.status === "Active" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => open(selected, "Suspend")}
                  >
                    Suspend
                  </Button>
                )}
                {selected.status !== "Banned" && (
                  <Button
                    size="sm"
                    className="danger"
                    variant="outline"
                    onClick={() => open(selected, "Ban")}
                  >
                    Ban
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={selected.rank === "Rookie"}
                  onClick={() => open(selected, "Reset rank")}
                >
                  Reset rank
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit}>
              {dialog.action === "Ban" ? (
                <label>
                  Ban reason
                  <Textarea
                    name="reason"
                    required
                    maxLength={1000}
                    readOnly={saving}
                  />
                </label>
              ) : (
                <p>
                  {dialog.action === "Suspend"
                    ? "Change this player’s status to Suspended."
                    : "Change this player’s rank from " +
                      selected.rank +
                      " to Rookie."}
                </p>
              )}
              {error && <p role="alert">{error}</p>}
              <div className="ad-actions">
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={close}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className={dialog.action === "Ban" ? "danger" : "primary"}
                >
                  {saving
                    ? "Saving…"
                    : dialog.action === "Reset rank"
                      ? "Reset rank"
                      : dialog.action + " player"}
                </Button>
              </div>
            </form>
          )}
        </ArenaDialog>
      )}
    </div>
  )
}
