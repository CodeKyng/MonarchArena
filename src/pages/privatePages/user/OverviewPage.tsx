import { usePlayerRank, usePlatformInfo } from "@/lib/standings"
import { Link } from "react-router"
import {
  ArrowUpRight,
  Clock3,
  Crown,
  Megaphone,
  Swords,
  Trophy,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

import { TournamentLink } from "@/components/TournamentLink"
import { useTournamentCatalog } from "@/lib/tournament-catalog"
import { money } from "./data"
import { Checkin, EventCard, type Props } from "./dashboard-parts"

import "./overview.css"

export function Overview(props: Props) {
  const { p } = props
  const { tournaments } = useTournamentCatalog()
  const rank = usePlayerRank(p.tag)
  const announcements =
    usePlatformInfo()?.announcements?.filter((a) => a.target !== "Hosts") ?? []
  const next = tournaments.find(
    (event) => event.status !== "Past" && p.joined.includes(event.title)
  )
  const upcoming = tournaments
    .filter((event) => event.status === "Upcoming")
    .slice(0, 3)

  return (
    <div className="arena-overview">
      <h1>
        Welcome back, <Link to="/dashboard/profile">{p.tag}</Link>
      </h1>
      <div className="overview-board">
        <Card className="overview-rank">
          <CardHeader>
            <CardTitle>
              <Crown aria-hidden="true" /> Player rank
            </CardTitle>
          </CardHeader>
          <CardContent>
            <strong>{rank.tier}</strong>
            <div className="overview-xp">
              <div>
                <b>
                  {rank.xp} / {rank.nextTierXP} XP
                </b>
                <span>Tournament XP</span>
              </div>
              <progress
                aria-label="XP toward Elder"
                value={rank.xp}
                max={rank.nextTierXP}
              />
            </div>
          </CardContent>
          <img src="/monarch-crest.png" alt="" />
        </Card>
        <Card className="overview-match">
          <CardHeader>
            <CardTitle>
              <Swords aria-hidden="true" /> Next match
            </CardTitle>
          </CardHeader>
          <CardContent>
            {next ? (
              <>
                <h2>
                  <TournamentLink id={next.id} name={next.title} />
                </h2>
                <p>{next.game}</p>
                <p className="overview-time">
                  <Clock3 size={15} /> {next.time}
                </p>
                <Checkin {...props} title={next.title} />
              </>
            ) : (
              <>
                <h2>No match scheduled</h2>
                <p>Join a tournament to see your next match here.</p>
                <Button
                  nativeButton={false}
                  render={<Link to="/dashboard/tournaments" />}
                >
                  Browse tournaments <ArrowUpRight />
                </Button>
              </>
            )}
          </CardContent>
        </Card>
        <Card className="overview-prizes">
          <CardHeader>
            <CardTitle>
              <Trophy aria-hidden="true" /> Prize allocations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <strong>{money(rank.winnings)}</strong>
            <Link to="/dashboard/wallet">
              View wallet <ArrowUpRight size={15} />
            </Link>
          </CardContent>
        </Card>
      </div>
      <section aria-labelledby="overview-upcoming">
        <header className="overview-section-heading">
          <h2 id="overview-upcoming">Upcoming tournaments</h2>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link to="/dashboard/tournaments" />}
          >
            Browse all <ArrowUpRight />
          </Button>
        </header>
        {!upcoming.length && <p>No upcoming tournaments.</p>}
        <div className="db-grid">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} {...props} />
          ))}
        </div>
      </section>
      <Card className="overview-news">
        <CardHeader>
          <CardTitle>
            <Megaphone aria-hidden="true" /> Announcements
          </CardTitle>
        </CardHeader>
        <CardContent>
          {announcements.length
            ? announcements.map((a) => (
                <p key={a.id}>
                  <strong>{a.title}</strong> · {a.message}
                </p>
              ))
            : "No announcements yet."}
        </CardContent>
      </Card>
    </div>
  )
}
