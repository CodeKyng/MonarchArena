import { Link } from "react-router"
import {
  Activity,
  ArrowUpRight,
  Banknote,
  Radio,
  ShieldAlert,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react"
import { NamedActivity, TournamentLink } from "@/components/TournamentLink"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { money } from "./model"
import { feeTotal } from "./Operations"
import { showTournament } from "./tournament-details"
import type { Props } from "./admin-page-types"
import { Badge } from "./ui"
import "./admin-overview.css"



export function AdminOverview({ s, ask }: Props) {
  const now = new Date()
  const dailySignups = Array.from({length:7}, (_,i) => {
    const day = new Date(now.getTime() - (6-i)*86400000).toLocaleDateString("en-CA",{timeZone:"Africa/Lagos"})
    return s.users.filter(user => user.joined === day).length
  })
  const live = s.tournaments.filter((t) => t.status === "Live")
  const stats = [
    { label: "Total players", value: s.users.length, icon: Users },
    { label: "Live tournaments", value: live.length, icon: Radio },
    { label: "Total prize paid", value: money(feeTotal(s)), icon: Banknote },
    {
      label: "Pending payouts",
      value: s.payments.filter((p) => p.status === "Pending").length,
      icon: Wallet,
    },
    {
      label: "Open disputes",
      value: s.reports.filter((r) => r.status === "Open").length,
      icon: ShieldAlert,
    },
    {
      label: "New signups today",
      value: dailySignups.at(-1),
      icon: UserPlus,
    },
  ]
  const peak = Math.max(1,...dailySignups)
  return (
    <div className="admin-overview">
      <div className="ad-heading">
        <h1>Welcome back, Admin 👑</h1>
        <time>
          {now.toLocaleDateString("en-GB", {
            dateStyle: "full",
            timeZone: "Africa/Lagos",
          })}
        </time>
      </div>
      <div className="admin-metrics">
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
      <div className="admin-insights">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Signups last 7 days</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="signup-bars" aria-label="Daily signups">
              {dailySignups.map((count, i) => {
                const date = new Date(now.getTime() - (6 - i) * 86400000)
                return (
                  <li key={i}>
                    <strong>{count}</strong>
                    <span
                      aria-hidden="true"
                      style={{ height: (count / peak) * 7 + "rem" }}
                    />
                    <time
                      dateTime={date.toLocaleDateString("en-CA", {
                        timeZone: "Africa/Lagos",
                      })}
                    >
                      {date.toLocaleDateString("en-GB", {
                        weekday: "short",
                        timeZone: "Africa/Lagos",
                      })}
                    </time>
                  </li>
                )
              })}
            </ol>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Recent activity</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {s.activity.length ? (
              <ol className="admin-activity">
                {s.activity.slice(0, 4).map((text, i) => (
                  <li key={i}>
                    <Activity size={16} aria-hidden="true" />
                    <span>
                      <NamedActivity text={text} />
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p>No recent activity.</p>
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <div className="ad-heading">
            <CardTitle>
              <h2>Live tournaments</h2>
            </CardTitle>
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link to="/admin/tournaments" />}
            >
              View all <ArrowUpRight />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {live.length ? (
            <Table aria-label="Live tournaments">
              <TableHeader>
                <TableRow>
                  {["Tournament", "Game", "Players", "Status", "Actions"].map(
                    (h) => (
                      <TableHead scope="col" key={h}>
                        {h}
                      </TableHead>
                    )
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {live.slice(0, 4).map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>
                      <TournamentLink name={t.name} tournament={t} />
                    </TableCell>
                    <TableCell>{t.game}</TableCell>
                    <TableCell>
                      {t.players}/{t.max}
                    </TableCell>
                    <TableCell>
                      <Badge v={t.status} />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={"View " + t.name}
                        onClick={() => showTournament(t, ask)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p>No tournaments are live.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
