import { GamerTag } from "@/components/GamerTag"
import { TournamentLink } from "@/components/TournamentLink"
import { useState } from "react"
import { Badge, Filter, Grid, Select, Table } from "./ui"
import { money, ranks, reportTypes, today } from "./model"
import type { Props } from "./admin-page-types"
export function feeTotal(s: Props["s"]) {
  return (
    2450000 +
    s.payments
      .filter((p) => p.type === "Withdrawal" && p.status === "Paid")
      .reduce((n, p) => n + p.amount, 0)
  )
}
export function Payments({ s, change, ask }: Props) {
  const [tab, set] = useState("Pending Payouts"),
    pending = s.payments.filter((p) => p.status === "Pending")
  return (
    <>
      <h1>Payments &amp; Payouts</h1>
      <Grid
        items={[
          ["Pending payouts", money(pending.reduce((n, p) => n + p.amount, 0))],
          ["Revenue · Entry fees", money(890000)],
          ["Total paid out", money(feeTotal(s))],
        ]}
      />
      <Filter
        options={["Pending Payouts", "All Transactions"]}
        value={tab}
        set={set}
      />
      <Table
        heads={[
          "Date",
          "Player",
          "Type",
          "Tournament",
          "Amount",
          "Method",
          "Status",
          ...(tab === "Pending Payouts" ? ["Actions"] : []),
        ]}
        rows={(tab === "Pending Payouts" ? pending : s.payments).map((p) => [
          p.date,
          <GamerTag tag={p.player}/>,
          p.type,
          <TournamentLink name={p.event} />,
          money(p.amount),
          p.method,
          <Badge v={p.status} />,
          ...(tab === "Pending Payouts"
            ? [
                <div className="ad-actions">
                  {["Approve Payout", "Reject"].map((a) => (
                    <button
                      key={a}
                      className={a === "Reject" ? "danger" : "approve"}
                      onClick={() =>
                        ask({
                          title: a + " · " + money(p.amount),
                          body: (
                            <p>
                              <GamerTag tag={p.player}/> · {p.method} ·{" "}
                              <TournamentLink name={p.event} />. This updates
                              the preview ledger.
                            </p>
                          ),
                          button: a,
                          danger: a === "Reject",
                          submit: () =>
                            change(a + " · " + p.player, (d) => {
                              const row = d.payments.find((x) => x.id === p.id)!
                              if (row.status === "Pending")
                                row.status =
                                  a === "Reject" ? "Rejected" : "Paid"
                            }),
                        })
                      }
                    >
                      {a}
                    </button>
                  ))}
                </div>,
              ]
            : []),
        ])}
      />
      <section>
        <h2>Platform fee</h2>
        <form
          className="ad-tools"
          onSubmit={(e) => {
            e.preventDefault()
            const v = Number(new FormData(e.currentTarget).get("fee"))
            change("Updated platform fee", (d) => {
              d.fee = v
            })
          }}
        >
          <label>
            Entry fee share (%)
            <input
              type="number"
              name="fee"
              min="0"
              max="100"
              step=".01"
              defaultValue={s.fee}
              required
            />
          </label>
          <button>Save fee</button>
        </form>
      </section>
    </>
  )
}
export function Reports({ s, ask, change }: Props) {
  const [tab, set] = useState("Open"),
    [type, setType] = useState("All types")
  return (
    <>
      <h1>Reports &amp; Disputes</h1>
      <Grid
        items={[
          ["Open", s.reports.filter((r) => r.status === "Open").length],
          [
            "Resolved today",
            s.reports.filter((r) => r.resolved === today()).length,
          ],
          ["Avg resolve time", "4h"],
        ]}
      />
      <Filter options={["Open", "Resolved", "All"]} value={tab} set={set} />
      <Select
        label="Report type"
        options={["All types", ...reportTypes]}
        value={type}
        set={setType}
      />
      <Table
        heads={[
          "ID",
          "Reporter",
          "Reported player / event",
          "Type",
          "Description",
          "Date",
          "Status",
          "Actions",
        ]}
        rows={s.reports
          .filter(
            (r) =>
              (tab === "All" || r.status === tab) &&
              (type === "All types" || r.type === type)
          )
          .map((r) => {
            const details = (
              <>
                <p>
                  <GamerTag tag={r.reporter}/> reported <GamerTag tag={r.target}/> in{" "}
                  <TournamentLink name={r.event} />.
                </p>
                <p>{r.description}</p>
                <h3>Evidence &amp; match proof</h3>
                <p>
                  No screenshots or chat transcript attached to this sample
                  report.
                </p>
                {r.outcome && <p>Resolution · {r.outcome}</p>}
              </>
            )
            const resolve = (action: string) =>
              ask({
                title: action + " · " + r.id,
                body: details,
                fields:
                  action === "Declare Winner"
                    ? [
                        {
                          name: "winner",
                          label: "Winner",
                          options: [r.reporter, r.target],
                        },
                      ]
                    : action === "Ban Player"
                      ? [
                          {
                            name: "reason",
                            label: "Ban reason",
                            type: "textarea",
                          },
                        ]
                      : action === "Refund Entry"
                        ? [
                            {
                              name: "amount",
                              label: "Refund amount (₦)",
                              type: "number",
                              min: 1,
                            },
                          ]
                        : [],
                button: action,
                danger: action === "Ban Player",
                submit: (v) =>
                  change(action + " · " + r.id, (d) => {
                    const row = d.reports.find((x) => x.id === r.id)!
                    if (row.status !== "Open") return
                    row.status = "Resolved"
                    row.resolved = today()
                    row.outcome = action + (v.winner ? " · " + v.winner : "")
                    if (action === "Ban Player")
                      Object.assign(
                        d.users.find((u) => u.tag === r.target)!,
                        { status: "Banned", reason: v.reason }
                      )
                    if (action === "Refund Entry")
                      d.payments.unshift({
                        id: crypto.randomUUID(),
                        player: r.reporter,
                        event: r.event,
                        amount: +v.amount,
                        date: today(),
                        status: "Paid",
                        type: "Refund",
                        method: "Bank",
                      })
                  }),
              })
            return [
              r.id,
              <GamerTag tag={r.reporter}/>,
              <>
                <GamerTag tag={r.target}/> / <TournamentLink name={r.event} />
              </>,
              r.type,
              r.description,
              r.date,
              <Badge v={r.status} />,
              <div className="ad-actions">
                <button onClick={() => ask({ title: r.id, body: details })}>
                  View
                </button>
                {r.status === "Open" && (
                  <button
                    onClick={() =>
                      ask({
                        title: "Resolve " + r.id,
                        body: (
                          <>
                            {details}
                            <div className="ad-actions">
                              {[
                                "Declare Winner",
                                "Order Rematch",
                                "Refund Entry",
                                "Ban Player",
                                "Dismiss Report",
                              ].map((a) => (
                                <button
                                  type="button"
                                  key={a}
                                  onClick={() => resolve(a)}
                                >
                                  {a}
                                </button>
                              ))}
                            </div>
                          </>
                        ),
                      })
                    }
                  >
                    Resolve
                  </button>
                )}
              </div>,
            ]
          })}
      />
    </>
  )
}
export function Settings({ s, ask, change }: Props) {
  function list(which: "games" | "roles") {
    const label = which === "games" ? "game" : "role"
    return (
      <div>
        <h3>{which === "games" ? "Games" : "Guild roles"}</h3>
        <div className="ad-actions">
          {s[which].map((v) => (
            <button
              aria-label={"Remove " + v}
              key={v}
              disabled={s[which].length === 1}
              onClick={() =>
                ask({
                  title: "Remove " + v + "?",
                  submit: () =>
                    change("Removed " + v, (d) => {
                      d[which] = d[which].filter((x) => x !== v)
                    }),
                })
              }
            >
              {v} ×
            </button>
          ))}
          <button
            onClick={() =>
              ask({
                title: "Add " + label,
                fields: [{ name: "name", label: "Name" }],
                submit: (v) => {
                  if (
                    s[which].some(
                      (x) => x.toLowerCase() === v.name.toLowerCase()
                    )
                  )
                    return "Already listed."
                  change("Added " + v.name, (d) => {
                    d[which].push(v.name)
                  })
                },
              })
            }
          >
            + Add {label}
          </button>
        </div>
      </div>
    )
  }
  return (
    <>
      <h1>Settings &amp; Announcements</h1>
      <section>
        <h2>Announcements</h2>
        <button
          onClick={() =>
            ask({
              title: "Create announcement",
              fields: [
                { name: "title", label: "Title" },
                { name: "message", label: "Message", type: "textarea" },
                {
                  name: "target",
                  label: "Audience",
                  options: ["All", "Players", "Hosts"],
                },
              ],
              button: "Post Announcement",
              submit: (v) =>
                change("Posted " + v.title, (d) =>
                  d.announcements.unshift({
                    id: crypto.randomUUID(),
                    title: v.title,
                    message: v.message,
                    target: v.target,
                  })
                ),
            })
          }
        >
          Post Announcement
        </button>
        {s.announcements.map((a) => (
          <article className="ad-notice" key={a.id}>
            <b>{a.title}</b>
            <small> · {a.target}</small>
            <p>{a.message}</p>
            <button
              onClick={() =>
                ask({
                  title: "Delete announcement?",
                  danger: true,
                  submit: () =>
                    change("Deleted announcement", (d) => {
                      d.announcements = d.announcements.filter(
                        (x) => x.id !== a.id
                      )
                    }),
                })
              }
            >
              Delete
            </button>
          </article>
        ))}
      </section>
      <section>
        <h2>Platform settings</h2>
        {list("games")}
        <form
          className="ad-tools"
          onSubmit={(e) => {
            e.preventDefault()
            const v = new FormData(e.currentTarget)
            change("Saved platform settings", (d) => {
              d.fee = Number(v.get("fee"))
              d.minWithdrawal = Number(v.get("min"))
              d.maxPlayers = Number(v.get("max"))
            })
          }}
        >
          {[
            ["Platform fee (%)", "fee", s.fee, 0, 100],
            ["Minimum withdrawal (₦)", "min", s.minWithdrawal, 1, 100000000],
            ["Max players per tournament", "max", s.maxPlayers, 2, 10000],
          ].map(([label, name, value, min, max]) => (
            <label key={name}>
              {label}
              <input
                type="number"
                name={String(name)}
                min={min}
                max={max}
                step={name === "fee" ? ".01" : "1"}
                defaultValue={value}
                required
              />
            </label>
          ))}
          <button>Save settings</button>
        </form>
      </section>
      <section>
        <h2>Ranks &amp; roles</h2>
        <form
          className="ad-tools"
          onSubmit={(e) => {
            e.preventDefault()
            const v = new FormData(e.currentTarget)
            const xp = ranks.map((r) => Number(v.get(r)))
            if (xp.some((x, i) => i > 0 && x <= xp[i - 1])) {
              ask({ title: "Rank thresholds must increase at each tier." })
              return
            }
            change("Updated XP thresholds", (d) => {
              d.xp = xp
            })
          }}
        >
          {ranks.map((r, i) => (
            <label key={r}>
              {r} XP
              <input
                name={r}
                type="number"
                min="0"
                defaultValue={s.xp[i]}
                required
              />
            </label>
          ))}
          <button>Save thresholds</button>
        </form>
        {list("roles")}
      </section>
      <section>
        <h2>Admin accounts</h2>
        <button
          onClick={() =>
            ask({
              title: "Add admin",
              fields: [
                { name: "name", label: "Name" },
                { name: "email", label: "Email", type: "email" },
                {
                  name: "role",
                  label: "Role",
                  options: ["Moderator", "Super Admin"],
                },
              ],
              submit: (v) => {
                if (
                  s.admins.some(
                    (a) => a.email.toLowerCase() === v.email.toLowerCase()
                  )
                )
                  return "This email is already listed."
                change("Added admin " + v.name, (d) =>
                  d.admins.push({
                    id: crypto.randomUUID(),
                    name: v.name,
                    email: v.email,
                    role: v.role,
                  })
                )
              },
            })
          }
        >
          Add Admin
        </button>
        <Table
          heads={["Name", "Email", "Role", "Actions"]}
          rows={s.admins.map((a) => [
            a.name,
            a.email,
            a.role,
            a.id === "self" ? (
              "Current account"
            ) : (
              <div className="ad-actions">
                <button
                  onClick={() =>
                    ask({
                      title: "Change role · " + a.name,
                      fields: [
                        {
                          name: "role",
                          label: "Role",
                          value: a.role,
                          options: ["Moderator", "Super Admin"],
                        },
                      ],
                      submit: (v) =>
                        change("Updated admin role", (d) => {
                          d.admins.find((x) => x.id === a.id)!.role = v.role
                        }),
                    })
                  }
                >
                  Change Role
                </button>
                <button
                  className="danger"
                  onClick={() =>
                    ask({
                      title: "Remove " + a.name + "?",
                      danger: true,
                      submit: () =>
                        change("Removed admin " + a.name, (d) => {
                          d.admins = d.admins.filter((x) => x.id !== a.id)
                        }),
                    })
                  }
                >
                  Remove
                </button>
              </div>
            ),
          ])}
        />
      </section>
      <section className="ad-danger">
        <h2>Danger zone</h2>
        <p>
          Season {s.season} · Reset tracked season wins and start a new season.
        </p>
        <button
          className="danger"
          onClick={() =>
            ask({
              title: "Reset leaderboard season?",
              body: (
                <p>
                  This clears season wins for all tracked players and opens
                  season {s.season + 1}.
                </p>
              ),
              danger: true,
              button: "Reset Leaderboard Season",
              submit: () =>
                change("Opened new leaderboard season", (d) => {
                  d.season++
                  d.users.forEach((u) => {
                    u.wins = 0
                  })
                }),
            })
          }
        >
          Reset Leaderboard Season
        </button>
      </section>
    </>
  )
}
