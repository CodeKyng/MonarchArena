import { events } from "@/lib/tournaments"
export const key = "monarch.admin.preview.v1"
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
  featured: boolean
}
const tags = [
  "LunaByte",
  "CrownShift",
  "RookNine",
  "NovaRush",
  "ArcScout",
  "Vanta",
  "EmberFox",
  "PixelPilot",
  "Knightfall",
  "KingKade",
  "MoonRook",
  "JadeWing",
]
const hosts = [
  "GuildHouse",
  "Nova League",
  "Kingside",
  "Orbit Crew",
  "Pixel Union",
  "Arena North",
]
const date = (days = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString("en-CA")
}
export function seed() {
  const tournaments: Tournament[] = Array.from({ length: 15 }, (_, i) => {
    const e = events[i % 6]
    return {
      id: "T" + (101 + i),
      name: i < 6 ? e.title : e.title + " · " + (Math.floor(i / 6) + 1),
      host: hosts[i % 6],
      game: e.game,
      prize: e.prize,
      players: e.filled,
      max: e.max,
      date: date(i < 8 ? 0 : 2),
      status:
        i < 8
          ? "Live"
          : ["Upcoming", "Completed", "Pending Approval", "Cancelled"][i % 4],
      featured: false,
    }
  })
  const users = tags.map((tag, i) => ({
    tag,
    email: tag.toLowerCase() + "@example.com",
    wallet: "arena-demo-" + (68100 + i),
    rank: ranks[(i + 1) % 4],
    wins: 28 - i,
    earned: 85000 - 3000 * i,
    joined: date(-40 - i),
    status: i === 10 ? "Suspended" : "Active",
    reason: "",
    event: tournaments[i].name,
  }))
  const payments = tags.map((player, i) => ({
    id: "P" + (421 + i),
    player,
    event: tournaments[i].name,
    amount: i === 11 ? 65000 : 25000,
    type: "Withdrawal",
    method: i % 2 ? "USDT" : "Bank",
    date: date(-1),
    status: "Pending",
  }))
  ;["Win", "Entry Fee", "Refund"].forEach((type, i) =>
    payments.push({
      ...payments[i],
      id: "H" + i,
      type,
      status: "Paid",
      amount: [20000, 1000, 1000][i],
    })
  )
  return {
    tournaments,
    users,
    hosts: Array.from({ length: 48 }, (_, i) => ({
      name: hosts[i] || "Guild " + (i + 1),
      status: i >= 42 ? "Pending Approval" : "Approved",
      rating: [4.5, 4.6, 4.7][i % 3],
      earnings: 20000 + i * 1000,
      paid: 40000 + i * 2000,
    })),
    payments,
    reports: Array.from({ length: 8 }, (_, i) => ({
      id: "R-" + (201 + i),
      reporter: tags[(i + 2) % 12],
      target: tags[i],
      event: tournaments[i].name,
      type: reportTypes[i % 4],
      description: [
        "Result differs from the submitted score.",
        "Captains submitted conflicting final scores.",
        "Player requested a payout status review.",
        "Player flagged messages in the match chat.",
      ][i % 4],
      date: date(),
      status: i < 5 ? "Open" : "Resolved",
      outcome: i < 5 ? "" : "Dismissed",
      resolved: i < 5 ? "" : date(),
    })),
    activity: [
      "Player LunaByte registered for FC 26 Tournament",
      "Host Nova League created a new tournament",
      "Payout ₦20,000 approved",
    ],
    games: events.map((e) => e.game),
    fee: 10,
    minWithdrawal: 1000,
    maxPlayers: 128,
    xp: [0, 1000, 5000, 10000],
    roles: ["Combatant", "Hunter", "Alchemist", "Explorer", "Escort"],
    season: 2,
    announcements: [
      {
        id: "a1",
        title: "Season 2 starts Friday",
        message: "Double XP for the opening weekend.",
        target: "All",
      },
    ],
    admins: [
      {
        id: "self",
        name: "CodeKyng",
        email: "codekyng@example.com",
        role: "Super Admin",
      },
      {
        id: "mod",
        name: "RoyalGuard",
        email: "guard@example.com",
        role: "Moderator",
      },
    ],
  }
}
export type Store = ReturnType<typeof seed>
export type Change = (message: string, apply: (draft: Store) => void) => void
export const today = () => date()

