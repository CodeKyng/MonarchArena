import { useDocument } from "./firestore"
import {
  useTournamentCatalog,
  type CatalogTournament,
} from "./tournament-catalog"

export interface PlatformInfo {
  season?: number
  seasonStart?: string
  rankOffsets?: Record<string, number>
  xp?: number[]
  announcements?: {
    id: string
    title: string
    message: string
    target: string
  }[]
}
export function usePlatformInfo() {
  return useDocument<PlatformInfo>("arenaPublic/platform").value
}
export function standingsFor(events: CatalogTournament[]) {
  const rows = new Map<
    string,
    { name: string; wins: number; points: number; winnings: number }
  >()
  for (const e of events) {
    if (e.status !== "Past" || !e.winner) continue
    const participants = new Set([
      e.winner,
      ...(e.rounds ?? []).flatMap((r) => r.players),
    ])
    for (const name of participants) {
      if (!name) continue
      const row = rows.get(name) ?? { name, wins: 0, points: 0, winnings: 0 }
      row.points += 10
      if (name === e.winner) {
        row.points += 100
        row.wins++
      }
      row.winnings += e.placements?.find((p) => p.player === name)?.amount ?? 0
      rows.set(name, row)
    }
  }
  return [...rows.values()].sort(
    (a, b) =>
      b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name)
  )
}
export function usePlayerRank(tag: string) {
  const { tournaments } = useTournamentCatalog()
  const config = usePlatformInfo()
  const thresholds = config?.xp ?? [0, 1000, 5000, 10000]
  const rows = standingsFor(tournaments)
  const index = rows.findIndex((row) => row.name === tag)
  const xp = Math.max(
    0,
    (rows[index]?.points ?? 0) - (config?.rankOffsets?.[tag] ?? 0)
  )
  const tier = thresholds.reduce(
    (current, threshold, i) => (xp >= threshold ? i : current),
    0
  )
  return {
    xp,
    tier: ["Rookie", "Adventurer", "Elder", "Monarch"][tier],
    nextTierXP: thresholds[tier + 1] ?? thresholds[tier],
    winnings: rows[index]?.winnings ?? 0,
    points: xp,
    wins: rows[index]?.wins ?? 0,
    position: index + 1,
  }
}
