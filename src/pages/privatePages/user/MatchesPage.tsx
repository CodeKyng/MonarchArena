import { CalendarDays, GitBranch, Trophy } from "lucide-react"
import { Link } from "react-router"
import { GamerTag } from "@/components/GamerTag"
import { TournamentLink } from "@/components/TournamentLink"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTournamentCatalog } from "@/lib/tournament-catalog"

import { Checkin, type Props } from "./dashboard-parts"
import "./matches.css"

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
        <dd>{time}</dd>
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
  const { tournaments } = useTournamentCatalog()
  const mine = tournaments.filter((e) => p.joined.includes(e.title))
  const scheduled = mine.filter((e) => e.status !== "Past")
  const results = mine.filter((e) => e.status === "Past" && e.winner)
  const brackets = mine.filter((e) => e.rounds?.length)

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
                key={event.id}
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
                        <TournamentLink id={event.id} name={event.title} />
                      </h2>
                    </div>
                    <Checkin {...props} title={event.title} />
                  </div>
                  <MatchDetails
                    opponent={event.rounds
                      ?.at(-1)
                      ?.players.find(
                        (tag, i, all) => tag !== p.tag && all[i ^ 1] === p.tag
                      )}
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
          {!results.length && <p>No completed tournament results.</p>}
          {results.map((match) => (
            <Card key={match.id}>
              <CardContent>
                <div className="match-heading">
                  <div>
                    <small>{match.game}</small>
                    <h2>
                      <TournamentLink id={match.id} name={match.title} />
                    </h2>
                  </div>
                  <span
                    className="match-result"
                    data-result={match.winner === p.tag ? "Win" : "Loss"}
                  >
                    {match.winner === p.tag ? "Win" : "Loss"}
                  </span>
                </div>
                <MatchDetails time={match.time} />
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="Bracket">
          <Card>
            <CardContent>
              {brackets.length ? (
                brackets.map((event) => (
                  <section key={event.id}>
                    <h2>
                      <TournamentLink id={event.id} name={event.title} />
                    </h2>
                    {event.rounds?.map((round, i) => (
                      <div key={i}>
                        <h3>Round {i + 1}</h3>
                        {round.players
                          .filter((_, j) => j % 2 === 0)
                          .map((tag, j) => (
                            <p key={j}>
                              {tag} vs {round.players[j * 2 + 1] || "Bye"}{" "}
                              {round.victors[j] &&
                                " · Winner: " + round.victors[j]}
                            </p>
                          ))}
                      </div>
                    ))}
                  </section>
                ))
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
