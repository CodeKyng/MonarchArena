import { Link, useSearchParams } from "react-router"
import { ArrowUpRight, Search } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useTournamentCatalog } from "@/lib/tournament-catalog"
import { games } from "./data"
import { EventCard, type Props } from "./dashboard-parts"

const filters = ["All", "Live Now", "Upcoming", "Past", "Free", "Paid"]

export function Browse(props: Props) {
  const [params, setParams] = useSearchParams()
  const query = params.get("q") ?? ""
  const game = params.get("game") ?? ""
  const filter = params.get("filter") ?? "All"
  const term = query.trim().toLowerCase()
  const { tournaments, loading, error } = useTournamentCatalog()
  const list = tournaments.filter(event =>
    (!game || game === event.game) &&
    (event.title + " " + event.game).toLowerCase().includes(term) &&
    (filter === "All" || filter === event.status ||
      (filter === "Free" && !event.fee) || (filter === "Paid" && event.fee > 0))
  )

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return <section className="arena-browse">
    <header className="browse-heading">
      <h1>Browse tournaments</h1>
      <Button variant="outline" nativeButton={false} render={<Link to="/dashboard/community"/>}>
        Tournament pages &amp; following <ArrowUpRight/>
      </Button>
    </header>
    <Card className="browse-toolbar">
      <CardContent>
        <div className="browse-fields">
          <label className="browse-search"><Search size={17} aria-hidden="true"/>
            <Input aria-label="Search by tournament or game" type="search" placeholder="Search tournaments or games"
              value={query} onChange={e => update("q", e.target.value)}/>
          </label>
          <select aria-label="Game filter" value={game} onChange={e => update("game", e.target.value)}>
            <option value="">All games</option>
            {games.map(name => <option key={name}>{name}</option>)}
          </select>
        </div>
        <div className="browse-filters" role="group" aria-label="Tournament filters">
          {filters.map(name => <Button key={name} size="sm" variant="ghost" aria-pressed={name === filter}
            onClick={() => update("filter", name === "All" ? "" : name)}>{name}</Button>)}
        </div>
      </CardContent>
    </Card>
    <p className="browse-count" role="status">{list.length} {list.length === 1 ? "tournament" : "tournaments"}</p>
    {loading || error ? <p role="status">{error || "Loading tournaments…"}</p> : list.length ? <div className="browse-grid">{list.map(event => <EventCard key={event.id} event={event} {...props}/>)}</div>
      : <Card className="browse-toolbar"><CardContent><h2>No tournaments match these filters.</h2>
        <Button variant="outline" onClick={() => setParams({}, {replace:true})}>Clear filters</Button>
      </CardContent></Card>}
  </section>
}
