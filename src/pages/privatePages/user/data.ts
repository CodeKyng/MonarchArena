import { launchGames } from "@/lib/game-formats"
export const money = (amount: number) => "₦" + amount.toLocaleString("en-NG")
export const games = launchGames
export interface Hosted {
  mode?: string
  format?: string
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
  declined?: string[]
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
  tag: "",
  bio: "",
  games: [] as string[],
  socials: ["", "", "", ""],
  joined: [] as string[],
  joinTimes: {} as Record<string, number>,
  checked: [] as string[],
  balance: 0,
  spent: 0,
  notices: false,
  prefs: [true, true, false],
  methods: [] as string[],
  tickets: [] as string[],
  tx: [] as Tx[],
  hosted: [] as Hosted[],
}
export type Player = typeof initial
export type Edit = (changes: Partial<Player>, seriesId?: string) => Promise<boolean>
export const today = () =>
  new Date().toLocaleDateString("en-GB", { month: "short", day: "numeric" })

export const playedTournaments = (p: Player) => p.joined.filter(title =>
  title !== "Crown Cup" || !!p.joinTimes?.[title])
