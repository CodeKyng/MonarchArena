import { usePlayerRank } from "@/lib/standings"
import { launchGame } from "@/lib/game-formats"
import { Connections } from "./Social"
import { TournamentLink } from "@/components/TournamentLink"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Crown } from "lucide-react"
import "./player-profile.css"
import { money, type Player } from "./data"

export function playerSummary(p: Player) {
  const prizes = p.tx.filter((t) => t.type === "Win" && t.event)
  const wins = new Set(prizes.map((t) => t.event))
  return {
    activity: p.joined.map((title) => ({
      title,
      time: p.joinTimes[title] ?? 0,
    })),
    tag: p.tag,
    bio: p.bio,
    role: "",
    games: p.games,
    socials: p.socials,
    entered: new Set([
      ...p.joined,
      ...wins,
      ...p.tx.filter((t) => t.type === "Entry Fee").map((t) => t.event),
    ]).size,
    won: wins.size,
    hosted: p.hosted.filter((h) => h.status !== "Draft").length,
    winnings: prizes.reduce((sum, t) => sum + t.amount, 0),
  }
}
export type Summary = ReturnType<typeof playerSummary>
export function PlayerDetails({
  p,
  id,
  onEdit,
}: {
  p: Summary
  id: string
  onEdit?: () => void
}) {
  const seasonRank = usePlayerRank(p.tag)
  const activeGames = [...new Set(p.games.map(launchGame).filter(Boolean))]
  const networks = ["X", "Discord", "Instagram", "Twitch"]
  const initials = Array.from(p.tag).slice(0, 2).join("").toUpperCase()
  const joins = [...(p.activity ?? [])].sort((a, b) => b.time - a.time)
  return (
    <Card className="arena-player member-profile">
      <header>
        <div className="player-cover" aria-hidden="true">
          <img src="/monarch-crest.png" alt="" />
        </div>
        <div className="player-identity">
          <div className="player-actions">
            <span className="player-monogram" aria-hidden="true">
              {initials}
            </span>
            {onEdit && (
              <Button variant="outline" onClick={onEdit}>
                Edit Profile
              </Button>
            )}
          </div>
          <h1>{p.tag}</h1>
          <p className="player-role">
            <Crown size={16} aria-hidden="true" />
            <strong>{seasonRank.tier}</strong>
          </p>
          {p.bio && <p>{p.bio}</p>}
          <Connections key={id} id={id} />
        </div>
      </header>
      <Tabs defaultValue="Activity">
        <TabsList aria-label="Profile sections" className="player-views">
          {["Activity", "Stats", "About"].map((label) => (
            <TabsTrigger key={label} value={label}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="Activity" className="player-content">
          {joins.length ? (
            <ol className="player-feed">
              {joins.map((e) => (
                <li key={e.title}>
                  <span className="player-mini" aria-hidden="true">
                    {initials}
                  </span>
                  <div>
                    <strong>{p.tag}</strong>
                    {e.time > 0 && (
                      <time dateTime={new Date(e.time).toISOString()}>
                        {new Date(e.time).toLocaleDateString()}
                      </time>
                    )}
                    <p>
                      Joined <TournamentLink name={e.title} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p>No tournament joins yet.</p>
          )}
        </TabsContent>
        <TabsContent value="Stats" className="player-content">
          <dl className="player-stats">
            {[
              ["Tournaments entered", new Set(p.activity?.map(e => e.title)).size],
              ["Tournament wins", seasonRank.wins],
              ["Tournaments hosted", p.hosted],
              ["Prizes awarded", money(seasonRank.winnings)],
            ].map(([label, value]) => (
              <div key={label} className="profile-stat">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>
        <TabsContent value="About" className="player-content">
          <CardContent className="profile-about">
            <h2>Games I play</h2>
            <div className="player-games">
              {activeGames.length
                ? activeGames.map((game) => <span key={game}>{game}</span>)
                : "No games selected."}
            </div>
            <h2>Social links</h2>

            {networks.some((_, i) => p.socials[i]) ? (
              <ul className="grid gap-2">
                {networks.map((name, i) => {
                  const url = p.socials[i]
                  if (!url) return null
                  return (
                    <li key={name}>
                      <strong>{name}</strong>{" "}
                      {/^https?:\/\//i.test(url) ? (
                        <a
                          className="break-all underline"
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {url}
                        </a>
                      ) : (
                        <span className="break-all">{url}</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p>No social links added.</p>
            )}
          </CardContent>
        </TabsContent>
      </Tabs>
    </Card>
  )
}
