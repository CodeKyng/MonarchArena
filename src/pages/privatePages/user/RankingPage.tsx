import { useState } from "react"
import { Link } from "react-router"
import { Check, Crown, Medal } from "lucide-react"
import { GamerTag } from "@/components/GamerTag"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress, ProgressLabel } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { games, money, names, seasonRank } from "./data"
import "./ranking.css"

const periods = ["This season", "All time", "By game"] as const
const tiers = ["Rookie", "Adventurer", "Elder", "Monarch"]


export function Ranking({ tag }: { tag: string }) {
  const [period, setPeriod] = useState<(typeof periods)[number]>("This season")
  const [game, setGame] = useState(games[0])
  const currentTier = tiers.indexOf(seasonRank.tier)
  const nextTier = tiers[currentTier + 1]
  const standings = names
    .map((name, index) => {
      const points =
        period === "All time"
          ? 9000 - index * 418 + (index % 3) * 600
          : period === "By game"
            ? 1900 - ((index * 197 + games.indexOf(game) * 311) % 1600)
            : 5200 - index * 360
      return {
        name,
        points,
        wins: Math.floor(points / 100),
        winnings: Math.floor(points / 5) * 100,
      }
    })
    .sort((a, b) => b.points - a.points)
    .slice(0, 10)

  return (
    <section className="arena-ranking">
      <h1>Leaderboard &amp; Rank</h1>
      <Card className="rank-summary">
        <CardHeader>
          <CardTitle>
            <Link to="/dashboard/profile">{tag}</Link> · Season rank
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rank-identity">
            <div>
              <Crown aria-hidden="true" />
              <h2>{seasonRank.tier}</h2>
            </div>
            <dl>
              {[
                ["Rank", "#" + seasonRank.position],
                ["Wins", seasonRank.wins],
                ["Points", seasonRank.points.toLocaleString()],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Progress value={seasonRank.xp} max={seasonRank.nextTierXP}>
            <ProgressLabel>
              {seasonRank.xp} / {seasonRank.nextTierXP.toLocaleString()} XP
            </ProgressLabel>
            <span className="rank-next">
              {seasonRank.nextTierXP - seasonRank.xp} XP to {nextTier}
            </span>
          </Progress>
          <ol className="rank-path" aria-label="Rank progression">
            {tiers.map((tier, index) => (
              <li
                key={tier}
                aria-current={index === currentTier ? "step" : undefined}
              >
                {index < currentTier && (
                  <Check size={14} aria-label="Completed" />
                )}
                {tier}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
      <Card className="rank-board">
        <CardHeader>
          <CardTitle>
            <h2>Top 10 players</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rank-controls">
            <div role="group" aria-label="Leaderboard filter">
              {periods.map((option) => (
                <Button
                  key={option}
                  size="sm"
                  variant="ghost"
                  aria-pressed={option === period}
                  onClick={() => setPeriod(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
            {period === "By game" && (
              <select
                aria-label="Leaderboard game"
                value={game}
                onChange={(e) => setGame(e.target.value)}
              >
                {games.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            )}
          </div>
          <Table
            aria-label={`Top 10 players · ${period === "By game" ? game : period}`}
          >
            <TableHeader>
              <TableRow>
                {["Rank", "Player", "Wins", "Points", "Winnings"].map(
                  (label) => (
                    <TableHead scope="col" key={label}>
                      {label}
                    </TableHead>
                  )
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {standings.map((player, i) => (
                <TableRow key={player.name}>
                  <TableCell>
                    <span className="rank-place" data-place={i + 1}>
                      {i < 3 && <Medal size={16} aria-hidden="true" />}
                      {i + 1}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="rank-name">
                      <span aria-hidden="true">{player.name.slice(0, 2)}</span>
                      <GamerTag tag={player.name} />
                    </span>
                  </TableCell>
                  <TableCell>{player.wins}</TableCell>
                  <TableCell>{player.points.toLocaleString()}</TableCell>
                  <TableCell>{money(player.winnings)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  )
}
