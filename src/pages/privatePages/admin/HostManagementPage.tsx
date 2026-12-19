import { useState } from "react"
import { useSearchParams } from "react-router"
import { Clock3, Flag, Star } from "lucide-react"
import { ArenaDialog } from "@/components/ArenaDialog"
import { TournamentLink } from "@/components/TournamentLink"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { money, type Store } from "./model"
import { Badge } from "./ui"
import "./host-management.css"

type Host = Store["hosts"][number]
type Commit = (
  message: string,
  apply: (draft: Store) => void
) => Promise<boolean>
type Action = "View" | "Approve" | "Suspend" | "Reinstate"
const filters = ["All hosts", "Pending Approval", "Approved", "Suspended"]

export function HostManagementPage({
  s,
  change,
}: {
  s: Store
  change: Commit
}) {
  const [params, setParams] = useSearchParams()
  const filter = params.get("status") || "All hosts"
  const [dialog, setDialog] = useState<{
    name: string
    action: Action
    status: string
  } | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const visible = s.hosts.filter(
    (h) => filter === "All hosts" || h.status === filter
  )
  const host = dialog && s.hosts.find((h) => h.name === dialog.name)
  const events = host ? s.tournaments.filter((t) => t.host === host.name) : []
  const reports = host
    ? s.reports.filter(
        (r) => r.target === host.name || events.some((t) => t.name === r.event)
      )
    : []
  const rated = s.hosts.filter(host => host.rating > 0)
  const stats = [
    { label: "Total hosts", value: s.hosts.length, icon: Flag },
    {
      label: "Pending approvals",
      value: s.hosts.filter((h) => h.status === "Pending Approval").length,
      icon: Clock3,
    },
    {
      label: "Average host rating",
      value: rated.length
        ? (rated.reduce((n, h) => n + h.rating, 0) / rated.length).toFixed(
            1
          )
        : "—",
      icon: Star,
    },
  ]
  function open(h: Host, action: Action) {
    setError("")
    setDialog({ name: h.name, action, status: h.status })
  }
  function close() {
    if (!saving) setDialog(null)
  }
  function actions(h: Host) {
    return (
      <>
        {h.status === "Pending Approval" && (
          <Button size="sm" onClick={() => open(h, "Approve")}>
            Approve
          </Button>
        )}
        {h.status === "Suspended" ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => open(h, "Reinstate")}
          >
            Reinstate
          </Button>
        ) : (
          <Button
            size="sm"
            className="danger"
            variant="outline"
            onClick={() => open(h, "Suspend")}
          >
            Suspend
          </Button>
        )}
      </>
    )
  }
  async function confirm() {
    if (!dialog || dialog.action === "View" || saving) return
    const next = dialog.action === "Suspend" ? "Suspended" : "Approved"
    setSaving(true)
    setError("")
    try {
      const ok = await change(dialog.name + " · " + next, (d) => {
        const row = d.hosts.find((h) => h.name === dialog.name)
        if (!row || row.status !== dialog.status)
          throw Error("Host status changed. Review and retry.")
        row.status = next
      })
      if (ok) setDialog(null)
      else
        setError(
          "Could not update this host. Review the current status and retry."
        )
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="admin-hosts">
      <h1>Host Management</h1>
      <div className="admin-host-stats">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent>
              <span>{label}</span>
              <Icon size={18} aria-hidden="true" />
              <strong>{value}</strong>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent>
          <div
            role="group"
            aria-label="Host status"
            className="admin-host-filters"
          >
            {filters.map((label) => (
              <Button
                key={label}
                variant="ghost"
                size="sm"
                aria-pressed={label === filter}
                onClick={() => {
                  const next = new URLSearchParams(params)
                  if (label === "All hosts") next.delete("status")
                  else next.set("status", label)
                  setParams(next, { replace: true })
                }}
              >
                {label}
              </Button>
            ))}
          </div>
          <p role="status">
            {visible.length} {visible.length === 1 ? "host" : "hosts"}
          </p>
          {visible.length ? (
            <Table aria-label="Host management">
              <TableHeader>
                <TableRow>
                  {[
                    "Host",
                    "Tournaments",
                    "Players",
                    "Prize paid",
                    "Rating",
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
                {visible.map((h) => {
                  const hosted = s.tournaments.filter((t) => t.host === h.name)
                  return (
                    <TableRow key={h.name}>
                      <TableCell>
                        <Button variant="link" onClick={() => open(h, "View")}>
                          {h.name}
                        </Button>
                      </TableCell>
                      <TableCell>{hosted.length}</TableCell>
                      <TableCell>
                        {hosted.reduce((n, t) => n + t.players, 0)}
                      </TableCell>
                      <TableCell>{money(h.paid)}</TableCell>
                      <TableCell>{h.rating > 0 ? h.rating.toFixed(1) : "Not rated"}</TableCell>
                      <TableCell>
                        <Badge v={h.status} />
                      </TableCell>
                      <TableCell>
                        <div className="admin-host-actions">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => open(h, "View")}
                          >
                            View details
                          </Button>
                          {actions(h)}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          ) : (
            <p>No hosts in this view.</p>
          )}
        </CardContent>
      </Card>
      {dialog && host && (
        <ArenaDialog
          key={dialog.name + dialog.action}
          title={
            dialog.action === "View"
              ? host.name
              : dialog.action + " " + host.name + "?"
          }
          close={close}
        >
          {dialog.action === "View" ? (
            <div className="admin-host-details">
              <Badge v={host.status} />
              <dl>
                <div>
                  <dt>Host earnings</dt>
                  <dd>{money(host.earnings)}</dd>
                </div>
                <div>
                  <dt>Prize paid</dt>
                  <dd>{money(host.paid)}</dd>
                </div>
              </dl>
              <section>
                <h3>Hosted tournaments</h3>
                {events.length ? (
                  <ul>
                    {events.map((t) => (
                      <li key={t.id}>
                        <TournamentLink name={t.name} tournament={t} /> ·{" "}
                        {t.game} · {t.status}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No tournaments yet.</p>
                )}
              </section>
              <section>
                <h3>Reports</h3>
                {reports.length ? (
                  <ul>
                    {reports.map((r) => (
                      <li key={r.id}>
                        <strong>
                          {r.id} · {r.type}
                        </strong>{" "}
                        · {r.status}
                        <p>{r.description}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No reports on this host or their tournaments.</p>
                )}
              </section>
              <div className="admin-host-actions">{actions(host)}</div>
            </div>
          ) : (
            <>
              <p>
                Change this host’s status from {dialog.status} to{" "}
                {dialog.action === "Suspend" ? "Suspended" : "Approved"}.
              </p>
              {error && <p role="alert">{error}</p>}
              <div className="ad-actions">
                <Button variant="outline" disabled={saving} onClick={close}>
                  Cancel
                </Button>
                <Button
                  className={dialog.action === "Suspend" ? "danger" : "primary"}
                  disabled={saving}
                  onClick={confirm}
                >
                  {saving ? "Saving…" : dialog.action + " host"}
                </Button>
              </div>
            </>
          )}
        </ArenaDialog>
      )}
    </div>
  )
}
