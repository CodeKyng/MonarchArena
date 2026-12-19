import { useRecords } from "./firestore"
import { launchGame } from "./game-formats"
import { gameImage } from "./game-image"
import type { Series } from "./community"

export function useTournamentCatalog() {
  const feed = useRecords<Series>("arenaSeries")
  const tournaments = Object.entries(feed.records)
    .filter(
      ([, s]) =>
        !!launchGame(s.game) &&
        !["Draft", "Rejected", "Pending Approval", "Cancelled"].includes(
          s.status ?? ""
        )
    )
    .map(([id, s]) => ({
      ...s,
      id,
      game: launchGame(s.game),
      fee: s.fee ?? 0,
      max: s.max ?? 0,
      filled: s.seats ?? 0,
      image: s.cover || gameImage(s.game),
      prize:
        typeof s.prize === "number"
          ? "₦" + s.prize.toLocaleString("en-NG")
          : s.prize || "Unspecified",
      status:
        s.status === "Live"
          ? "Live Now"
          : s.status === "Completed"
            ? "Past"
            : "Upcoming",
      time: Number.isNaN(Date.parse(s.firstDate))
        ? s.firstDate
        : new Date(s.firstDate).toLocaleString("en-GB", {
            timeZone: "Africa/Lagos",
            dateStyle: "medium",
            timeStyle: "short",
          }) + " WAT",
    }))
    .sort((a, b) => a.firstDate.localeCompare(b.firstDate))
  return { tournaments, loading: feed.loading, error: feed.error }
}
export type CatalogTournament = ReturnType<
  typeof useTournamentCatalog
>["tournaments"][number]
