import {
  LayoutDashboard,
  Trophy,
  Swords,
  Crown,
  Wallet,
  Flag,
  UserRound,
  LifeBuoy,
} from "lucide-react"
export const pages = [
  ["", "Overview", LayoutDashboard],
  ["tournaments", "Tournaments", Trophy],
  ["matches", "My Matches", Swords],
  ["leaderboard", "Leaderboard", Crown],
  ["wallet", "Wallet", Wallet],
  ["host", "Host Center", Flag],
  ["profile", "Profile", UserRound],
  ["support", "Support", LifeBuoy],
] as const
