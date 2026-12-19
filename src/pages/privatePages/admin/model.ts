import { launchGames } from "@/lib/game-formats"
export const money = (n: number) => "₦" + n.toLocaleString("en-NG")
export const ranks = ["Rookie", "Adventurer", "Elder", "Monarch"]
export const reportTypes = [
  "Cheating",
  "Match Dispute",
  "Payout Issue",
  "Harassment",
]
export interface Tournament {
  prizeFormat?: string
  seriesId?: string
  id: string
  name: string
  host: string
  game: string
  prize: string
  players: number
  max: number
  date: string
  status: string
  mode?: string
  format?: string
  featured: boolean
}
export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" })
export function seed() {
  return {
    tournaments: [] as Tournament[],
    users: [] as {
      uid?: string
      tag: string
      email: string
      wallet: string
      rank: string
      wins: number
      earned: number
      joined: string
      status: string
      reason: string
      event: string
    }[],
    hosts: [] as {
      name: string
      status: string
      rating: number
      earnings: number
      paid: number
    }[],
    payments: [] as {
      id: string
      player: string
      event: string
      amount: number
      type: string
      method: string
      date: string
      status: string
    }[],
    reports: [] as {
      id: string
      reporter: string
      target: string
      event: string
      type: string
      description: string
      date: string
      status: string
      outcome: string
      resolved: string
    }[],
    announcements: [] as {
      id: string
      title: string
      message: string
      target: string
    }[],
    rankOffsets: {} as Record<string, number>,
    activity: [] as string[],
    admins: [] as { id: string; name: string; email: string; role: string }[],
    games: launchGames,
    fee: 10,
    minWithdrawal: 1000,
    maxPlayers: 128,
    xp: [0, 1000, 5000, 10000],
    season: 1,
  }
}
export type Store = ReturnType<typeof seed>
export type Change = (message: string, apply: (draft: Store) => void) => void
