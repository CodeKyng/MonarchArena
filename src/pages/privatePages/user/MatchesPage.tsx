import { CalendarDays, GitBranch, Trophy } from "lucide-react"
import { Link } from "react-router"
import { GamerTag } from "@/components/GamerTag"
import { TournamentLink } from "@/components/TournamentLink"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { events } from "@/lib/tournaments"
import { statuses } from "./data"
import { Checkin, type Props } from "./dashboard-parts"
import "./matches.css"

const results = [
  {
    title: "Royal Invitational",
    game: "FC 26",
    opponent: "ArcScout",
    time: "Dec 14 · 16:00",
    result: "Win",
    score: "3–1",
  },
  {
    title: "Rapid Open",
    game: "Chess",
    opponent: "RookNine",
    time: "Dec 12 · 17:00",
    result: "Loss",
    score: "0–1",
  },
]

function MatchDetails({
  opponent,
  time,
  score,
}: {
  opponent?: string
  time: string
  score?: string
}) {
  return (
    <dl className="match-details">
      <div>
        <dt>Opponent</dt>
        <dd>{opponent ? <GamerTag tag={opponent} /> : "Awaiting pairing"}</dd>
      </div>
      <div>
        <dt>Start time</dt>
        <dd>{time} WAT</dd>
      </div>
      <div>
        <dt>Score</dt>
        <dd>{score ?? "—"}</dd>
      </div>
    </dl>
  )
}

export function Matches(props: Props) {
  const { p } = props
  const scheduled = events.filter(
    (e, i) => p.joined.includes(e.title) && statuses[i] !== "Past"
  )
  const firstRound = [
    [p.tag, "LunaByte"],
    ["EmberFox", "Vanta"],
    ["ArcScout", "NovaRush"],
    ["RookNine", "Knightfall"],
  ]

  return (
    <section className="arena-matches">
      <h1>My Matches</h1>
      <Tabs defaultValue="Upcoming">
        <TabsList aria-label="Match views">
          <TabsTrigger value="Upcoming">
            <CalendarDays />
            Upcoming
          </TabsTrigger>
          <TabsTrigger value="Results">
            <Trophy />
            Results
          </TabsTrigger>
          <TabsTrigger value="Bracket">
            <GitBranch />
            Bracket
          </TabsTrigger>
        </TabsList>
        <TabsContent value="Upcoming">
          {scheduled.length ? (
            scheduled.map((event, i) => (
              <Card
                key={event.title}
                className={i === 0 ? "match-next" : undefined}
              >
                <CardContent>
                  <div className="match-heading">
                    <div>
                      <small>
                        {i === 0 ? "Next match · " : ""}
                        {event.game}
                      </small>
                      <h2>
                        <TournamentLink name={event.title} />
                      </h2>
                    </div>
                    <Checkin {...props} title={event.title} />
                  </div>
                  <MatchDetails
                    opponent={
                      event.title === "Crown Cup" ? "LunaByte" : undefined
                    }
                    time={event.time}
                  />
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent>
                <h2>No matches yet</h2>
                <Button
                  nativeButton={false}
                  render={<Link to="/dashboard/tournaments" />}
                >
                  Join a tournament
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="Results">
          {results.map((match) => (
            <Card key={match.title}>
              <CardContent>
                <div className="match-heading">
                  <div>
                    <small>{match.game}</small>
                    <h2>
                      <TournamentLink name={match.title} />
                    </h2>
                  </div>
                  <span className="match-result" data-result={match.result}>
                    {match.result}
                  </span>
                </div>
                <MatchDetails
                  opponent={match.opponent}
                  time={match.time}
                  score={match.score}
                />
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="Bracket">
          <Card>
            <CardContent>
              {p.joined.includes("Crown Cup") ? (
                <>
                  <h2>
                    <TournamentLink name="Crown Cup" /> bracket
                  </h2>
                  <div className="match-rounds">
                    <section>
                      <h3>Round 1</h3>
                      <ol>
                        {firstRound.map(([a, b], i) => (
                          <li key={i}>
                            <GamerTag tag={a} /> <small>vs.</small>{" "}
                            <GamerTag tag={b} />
                          </li>
                        ))}
                      </ol>
                    </section>
                    <section>
                      <h3>Semi-final</h3>
                      <ol>
                        <li>Winners of matches 1 and 2</li>
                        <li>Winners of matches 3 and 4</li>
                      </ol>
                    </section>
                    <section>
                      <h3>Final</h3>
                      <ol>
                        <li>Semi-final winners</li>
                      </ol>
                    </section>
                  </div>
                </>
              ) : (
                <>
                  <h2>No bracket available</h2>
                  <p>
                    Your bracket appears here when a participating tournament
                    has pairings.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  )
}
