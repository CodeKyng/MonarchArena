import { Link } from "react-router"
import { ArrowUpRight, Clock3, Crown, Megaphone, Swords, Trophy } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GamerTag } from "@/components/GamerTag"
import { TournamentLink } from "@/components/TournamentLink"
import { events } from "@/lib/tournaments"
import { money, season, statuses } from "./data"
import { Checkin, EventCard, type Props } from "./dashboard-parts"
import { playerSummary } from "./Players"
import "./overview.css"

export function Overview(props: Props) {
  const { p } = props
  const next = events.find((event, i) => statuses[i] !== "Past" && p.joined.includes(event.title))
  const upcoming = events.filter((_, i) => statuses[i] === "Upcoming").slice(0, 3)
  const summary = playerSummary(p)

  return (
    <div className="arena-overview">
      <h1>Welcome back, <Link to="/dashboard/profile">{p.tag}</Link></h1>
      <div className="overview-board">
        <Card className="overview-rank">
          <CardHeader><CardTitle><Crown aria-hidden="true"/> Player rank</CardTitle></CardHeader>
          <CardContent>
            <strong>Adventurer</strong>
            <div className="overview-xp">
              <div><b>650 / 1,000 XP</b><span>Next rank · Elder</span></div>
              <progress aria-label="XP toward Elder" value={650} max={1000}/>
            </div>
          </CardContent>
          <img src="/monarch-crest.png" alt=""/>
        </Card>
        <Card className="overview-match">
          <CardHeader><CardTitle><Swords aria-hidden="true"/> Next match</CardTitle></CardHeader>
          <CardContent>
            {next ? <>
              <h2><TournamentLink name={next.title}/></h2>
              <p>{next.game} · {next.title === "Crown Cup" ? <>vs. <GamerTag tag="LunaByte"/></> : "Awaiting pairing"}</p>
              <p className="overview-time"><Clock3 size={15}/> {next.time} WAT</p>
              <Checkin {...props} title={next.title}/>
            </> : <>
              <h2>No match scheduled</h2>
              <p>Join a tournament to see your next match here.</p>
              <Button nativeButton={false} render={<Link to="/dashboard/tournaments"/>}>Browse tournaments <ArrowUpRight/></Button>
            </>}
          </CardContent>
        </Card>
        <Card className="overview-prizes">
          <CardHeader><CardTitle><Trophy aria-hidden="true"/> Recorded winnings</CardTitle></CardHeader>
          <CardContent>
            <strong>{money(summary.winnings)}</strong>
            <Link to="/dashboard/wallet">View wallet <ArrowUpRight size={15}/></Link>
          </CardContent>
        </Card>
      </div>
      <section aria-labelledby="overview-upcoming">
        <header className="overview-section-heading"><h2 id="overview-upcoming">Upcoming tournaments</h2>
          <Button variant="ghost" nativeButton={false} render={<Link to="/dashboard/tournaments"/>}>Browse all <ArrowUpRight/></Button>
        </header>
        <div className="db-grid">{upcoming.map(event => <EventCard key={event.title} event={event} {...props}/>)}</div>
      </section>
      <Card className="overview-news">
        <CardHeader><CardTitle><Megaphone aria-hidden="true"/> Announcements</CardTitle></CardHeader>
        <CardContent>{season}</CardContent>
      </Card>
    </div>
  )
}
