import { GamerTag } from "@/components/GamerTag"
import { prizePlaces, prizeFormatError } from "@/lib/prizeFormat"
import { TournamentLink } from "@/components/TournamentLink"
import { useState } from "react"
import { useSearchParams } from "react-router"
import { Badge, Filter, Grid, Select, Table, type Ask } from "./ui"
import { money, ranks, type Store, type Change, type Tournament } from "./model"
export type Props = { s: Store; change: Change; ask: Ask }
export function showTournament(t: Tournament, ask: Ask) {
  ask({
    title: t.name,
    body: (
      <>
        <Badge v={t.status} />
        <p>
          {t.game} · Hosted by <GamerTag tag={t.host}/>
        </p>
        <p>
          {t.players}/{t.max} players · {t.prize} prize pool
        </p>
        {t.prizeFormat && <p>Prize format: {t.prizeFormat}</p>}
        <p>{t.date}</p>
      </>
    ),
  })
}
export function Tournaments({ s, change, ask }: Props) {
  const [status, set] = useState("All"),
    [game, setGame] = useState("All games"),
    [params, setParams] = useSearchParams()
  const q = params.get("q") || ""
  function update(t: Tournament, next: string) {
    change(t.name + " · " + next, (d) => {
      const row = d.tournaments.find((v) => v.id === t.id)!
      row.status = next
      if (next === "Cancelled" || next === "Rejected") row.featured = false
    })
  }
  return (
    <>
      <div className="ad-heading">
        <h1>Manage Tournaments</h1>
        <button
          className="primary"
          onClick={() =>
            ask({
              title: "Create tournament as admin",
              fields: [
                { name: "name", label: "Tournament name" },
                { name: "game", label: "Game", options: s.games },
                {
                  name: "prize",
                  label: "Prize pool (₦)",
                  type: "number",
                  min: 0,
                },
                {
                  name: "max",
                  label: "Player limit",
                  type: "number",
                  min: 2,
                  max: s.maxPlayers,
                },
                { name: "prizeFormat", label: "Prize format", placeholder: "Choose who receives prizes", options: Object.keys(prizePlaces) },
                { name: "date", label: "Start date", type: "date" },
              ],
              button: "Create tournament",
              submit: (v) => {
                const error = prizeFormatError(v.prizeFormat, Number(v.max))
                if (error) return error
                change("Created " + v.name, (d) =>
                  d.tournaments.unshift({
                    id: crypto.randomUUID(),
                    name: v.name,
                    host: "CodeKyng",
                    game: v.game,
                    prize: money(+v.prize),
                    prizeFormat: v.prizeFormat,
                    players: 0,
                    max: +v.max,
                    date: v.date,
                    status: "Upcoming",
                    featured: false,
                  })
                )
              },
            })
          }
        >
          + Create Tournament as Admin
        </button>
      </div>
      <Filter
        options={[
          "All",
          "Live",
          "Upcoming",
          "Completed",
          "Pending Approval",
          "Cancelled",
          "Rejected",
        ]}
        value={status}
        set={set}
      />
      <div className="ad-tools">
        <input
          aria-label="Search tournaments"
          placeholder="Search tournament or host"
          value={q}
          onChange={(e) => setParams({ q: e.target.value }, { replace: true })}
        />
        <Select
          label="Game"
          options={["All games", ...s.games]}
          value={game}
          set={setGame}
        />
      </div>
      <Table
        heads={[
          "Tournament",
          "Host",
          "Game",
          "Prize pool",
          "Players",
          "Date",
          "Status",
          "Actions",
        ]}
        rows={s.tournaments
          .filter(
            (t) =>
              (status === "All" || t.status === status) &&
              (game === "All games" || game === t.game) &&
              (t.name + " " + t.host).toLowerCase().includes(q.toLowerCase())
          )
          .map((t) => [
            <TournamentLink name={t.name} tournament={t} />,
            <GamerTag tag={t.host}/>,
            t.game,
            t.prize,
            t.players + "/" + t.max,
            t.date,
            <Badge v={t.status} />,
            <div className="ad-actions">
              <button onClick={() => showTournament(t, ask)}>View</button>
              {t.status === "Pending Approval" && (
                <>
                  <button onClick={() => update(t, "Upcoming")}>Approve</button>
                  <button
                    className="danger"
                    onClick={() =>
                      ask({
                        title: "Reject " + t.name + "?",
                        danger: true,
                        submit: () => update(t, "Rejected"),
                      })
                    }
                  >
                    Reject
                  </button>
                </>
              )}
              {["Live", "Upcoming"].includes(t.status) && (
                <button
                  aria-pressed={t.featured}
                  onClick={() =>
                    change(
                      (t.featured ? "Unfeatured " : "Featured ") + t.name,
                      (d) => {
                        d.tournaments.find((v) => v.id === t.id)!.featured =
                          !t.featured
                      }
                    )
                  }
                >
                  {t.featured ? "Featured ★" : "Feature"}
                </button>
              )}
              {!["Completed", "Rejected", "Cancelled"].includes(t.status) && (
                <button
                  className="danger"
                  onClick={() =>
                    ask({
                      title: "Cancel " + t.name + "?",
                      danger: true,
                      button: "Cancel tournament",
                      submit: () => update(t, "Cancelled"),
                    })
                  }
                >
                  Cancel
                </button>
              )}
            </div>,
          ])}
      />
    </>
  )
}
export function Players({ s, change, ask }: Props) {
  const [q, search] = useState(""),
    [rank, setRank] = useState("All ranks"),
    [status, setStatus] = useState("All statuses")
  return (
    <>
      <h1>Players &amp; Users</h1>
      <div className="ad-tools">
        <input
          aria-label="Search players"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Gamer tag, email or wallet"
        />
        <Select
          label="Rank"
          value={rank}
          set={setRank}
          options={["All ranks", ...ranks]}
        />
        <Select
          label="Player status"
          value={status}
          set={setStatus}
          options={["All statuses", "Active", "Suspended", "Banned"]}
        />
      </div>
      <Table
        heads={[
          "Gamer tag",
          "Email",
          "Rank",
          "Wins",
          "Total winnings",
          "Joined",
          "Status",
          "Actions",
        ]}
        rows={s.users
          .filter(
            (u) =>
              (u.tag + u.email + u.wallet)
                .toLowerCase()
                .includes(q.toLowerCase()) &&
              (rank === "All ranks" || rank === u.rank) &&
              (status === "All statuses" || status === u.status)
          )
          .map((u) => {
            const ban = (detail: boolean) =>
              ask({
                title: detail
                  ? u.tag + " · Player profile"
                  : "Ban " + u.tag + "?",
                body: detail ? (
                  <>
                    <p>
                      {u.email} · {u.wallet}
                    </p>
                    <p>
                      {u.rank} · {u.status} {u.reason}
                    </p>
                    <h3>Match history</h3>
                    <p>
                      {u.wins} wins · Latest result: win in{" "}
                      <TournamentLink name={u.event} />
                    </p>
                    <h3>Tournament history</h3>
                    <p>
                      <TournamentLink name={u.event} />
                    </p>
                    <h3>Payout history</h3>
                    {s.payments
                      .filter((t) => t.player === u.tag)
                      .map((t) => (
                        <p key={t.id}>
                          {t.date} · {money(t.amount)} · {t.status}
                        </p>
                      ))}
                  </>
                ) : undefined,
                fields:
                  u.status === "Banned"
                    ? []
                    : [
                        {
                          name: "reason",
                          label: "Ban reason",
                          type: "textarea",
                        },
                      ],
                danger: true,
                button: "Ban Player",
                submit:
                  u.status === "Banned"
                    ? undefined
                    : (v) =>
                        change("Banned " + u.tag, (d) =>
                          Object.assign(
                            d.users.find((x) => x.tag === u.tag)!,
                            { status: "Banned", reason: v.reason }
                          )
                        ),
              })
            return [
              <span className="ad-person">
                <i>{u.tag.slice(0, 2)}</i>
                <GamerTag tag={u.tag}/>
              </span>,
              u.email,
              u.rank,
              u.wins,
              money(u.earned),
              u.joined,
              <Badge v={u.status} />,
              <div className="ad-actions">
                <button onClick={() => ban(true)}>View Profile</button>
                {u.status === "Active" && (
                  <button
                    onClick={() =>
                      change("Suspended " + u.tag, (d) => {
                        d.users.find((x) => x.tag === u.tag)!.status =
                          "Suspended"
                      })
                    }
                  >
                    Suspend
                  </button>
                )}
                {u.status !== "Banned" && (
                  <button className="danger" onClick={() => ban(false)}>
                    Ban
                  </button>
                )}
                <button
                  disabled={u.rank === "Rookie"}
                  onClick={() =>
                    ask({
                      title: "Reset " + u.tag + " to Rookie?",
                      submit: () =>
                        change("Reset rank for " + u.tag, (d) => {
                          d.users.find((x) => x.tag === u.tag)!.rank = "Rookie"
                        }),
                    })
                  }
                >
                  Reset Rank
                </button>
              </div>,
            ]
          })}
      />
    </>
  )
}
export function Hosts({ s, change, ask }: Props) {
  const [tab, set] = useState("All Hosts")
  return (
    <>
      <h1>Host Management</h1>
      <Grid
        items={[
          ["Total hosts", s.hosts.length],
          [
            "Pending approvals",
            s.hosts.filter((h) => h.status === "Pending Approval").length,
          ],
          [
            "Avg host rating",
            (
              s.hosts.reduce((n, h) => n + h.rating, 0) / s.hosts.length
            ).toFixed(1),
          ],
        ]}
      />
      <Filter
        options={["All Hosts", "Pending Approval", "Approved", "Suspended"]}
        value={tab}
        set={set}
      />
      <Table
        heads={[
          "Host",
          "Hosted",
          "Players",
          "Prize paid",
          "Rating",
          "Status",
          "Actions",
        ]}
        rows={s.hosts
          .filter((h) => tab === "All Hosts" || h.status === tab)
          .map((h) => {
            const ts = s.tournaments.filter((t) => t.host === h.name)
            const reports = s.reports.filter((r) =>
              ts.some((t) => t.name === r.event)
            )
            const next = h.status === "Approved" ? "Suspended" : "Approved"
            return [
              <GamerTag tag={h.name}/>,
              ts.length,
              ts.reduce((n, t) => n + t.players, 0),
              money(h.paid),
              h.rating,
              <Badge v={h.status} />,
              <div className="ad-actions">
                <button
                  onClick={() =>
                    ask({
                      title: h.name,
                      body: (
                        <>
                          <p>Earnings · {money(h.earnings)}</p>
                          <h3>Hosted tournaments</h3>
                          <p>
                            {ts.length
                              ? ts.map((t, i) => (
                                  <span key={t.id}>
                                    {i > 0 ? ", " : ""}
                                    <TournamentLink
                                      name={t.name}
                                      tournament={t}
                                    />
                                  </span>
                                ))
                              : "No tournaments yet."}
                          </p>
                          <h3>Reports on hosted events</h3>
                          {reports.length ? (
                            reports.map((r) => (
                              <p key={r.id}>
                                {r.id} · {r.type} · {r.status}
                              </p>
                            ))
                          ) : (
                            <p>No reports.</p>
                          )}
                        </>
                      ),
                    })
                  }
                >
                  View
                </button>
                <button
                  onClick={() =>
                    change(h.name + " · " + next, (d) => {
                      d.hosts.find((x) => x.name === h.name)!.status = next
                    })
                  }
                >
                  {next === "Approved" ? "Approve" : "Suspend"}
                </button>
              </div>,
            ]
          })}
      />
    </>
  )
}
