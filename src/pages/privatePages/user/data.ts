import { events } from "@/lib/tournaments"
export const money = (amount: number) => "₦" + amount.toLocaleString("en-NG")
export const games = events.map((e) => e.game)
export const statuses = [
  "Live Now",
  "Upcoming",
  "Upcoming",
  "Upcoming",
  "Upcoming",
  "Past",
]
export const names = [
  "CrownShift",
  "LunaByte",
  "RookNine",
  "EmberFox",
  "Knightfall",
  "PixelPilot",
  "NovaRush",
  "ArcScout",
  "Vanta",
  "KingKade",
]
export const season = "Season 2 starts Friday - Double XP"
export interface Hosted {
  rounds?: { players: string[]; victors: string[] }[]
  placements?: {player: string; amount: number}[]
  prizeFormat?: string
  id: string
  title: string
  game: string
  fee: number
  prize: number
  max: number
  date: string
  rules: string
  status: string
  players: string[]
  pending: string[]
  bracket: string[]
  winner: string
  paid: boolean
}
export interface Tx {
  type: string
  event: string
  amount: number
  date: string
  status: string
}
export const initial = {
  tag: "CodeKyng",
  bio: "FC competitor and weekend tournament host.",
  role: "Combatant",
  games: ["FC 26", "Chess"],
  socials: ["", "", "", ""],
  joined: [] as string[],
  joinTimes: {} as Record<string, number>,
  checked: [] as string[],
  balance: 45000,
  spent: 5000,
  notices: true,
  prefs: [true, true, false],
  methods: [] as string[],
  tickets: [] as string[],
  tx: [
    {
      type: "Win",
      event: "Royal Invitational",
      amount: 15000,
      date: "Dec 14",
      status: "Paid",
    },
    {
      type: "Entry Fee",
      event: "Royal Invitational",
      amount: -1000,
      date: "Dec 12",
      status: "Paid",
    },
    {
      type: "Withdrawal",
      event: "Bank transfer",
      amount: -5000,
      date: "Dec 11",
      status: "Pending",
    },
  ] as Tx[],
  hosted: [
    {
      id: "guild",
      title: "Guild Chess Open",
      game: "Chess",
      fee: 0,
      prize: 10000,
      max: 16,
      date: "2026-12-20T15:00",
      rules: "Rapid chess. Single elimination.",
      status: "Draft",
      players: ["ArcScout", "LunaByte"],
      pending: ["RookNine", "Vanta"],
      bracket: [],
      winner: "",
      paid: false,
    },
  ] as Hosted[],
}
export type Player = typeof initial
export type Edit = (changes: Partial<Player>) => Promise<boolean>
export const today = () =>
  new Date().toLocaleDateString("en-GB", { month: "short", day: "numeric" })

export const playedTournaments = (p: Player) => p.joined.filter(title =>
  title !== "Crown Cup" || !!p.joinTimes?.[title])

export const seasonRank = {
  tier: "Adventurer",
  position: 12,
  xp: 650,
  nextTierXP: 1000,
  wins: 18,
  points: 1250,
}
