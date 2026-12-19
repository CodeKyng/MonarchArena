import { useTournamentCatalog } from "@/lib/tournament-catalog"
import { Link, useParams } from "react-router"
import { Crown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { type Series } from "@/lib/community"
import {
  profilePath,
  seriesFor,
  type TournamentRef,
} from "@/components/TournamentLink"
import { useDocument } from "@/lib/firestore"

export default function HostProfile() {
  const { seriesId = "" } = useParams()
  const { tournaments } = useTournamentCatalog()
  const admin = seriesId.startsWith("admin-")
  const series = useDocument<Series>(
    !admin && /^[\w-]{1,220}$/.test(seriesId) ? "arenaSeries/" + seriesId : ""
  )
  const featured = useDocument<{ events: TournamentRef[] }>(
    admin ? "arenaPublic/featured" : ""
  )
  const event = featured.value?.events.find(
    (item) => seriesFor(item) === seriesId
  )
  const host = series.value?.creator ?? event?.host
  const profile = useDocument<{ tag: string; bio: string }>(
    series.value ? "arenaHostProfiles/" + series.value.owner : ""
  )
  const hosted = series.value
    ? tournaments.filter((t) => t.owner === series.value?.owner)
    : [{ id: seriesId, title: event?.name, game: event?.game }]
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-12">
      <Link to="/" className="text-sm underline">
        MonarchArena
      </Link>
      {host ? (
        <Card>
          <CardHeader className="gap-3 bg-gradient-to-br from-violet-950 to-zinc-950 p-8 text-white">
            <Crown className="text-yellow-400" aria-hidden="true" />
            <p className="text-sm">Tournament host</p>
            <CardTitle className="text-3xl">
              {profile.value?.tag || host}
            </CardTitle>
            {profile.value?.bio && <p>{profile.value.bio}</p>}
          </CardHeader>
          <CardContent className="space-y-3 p-6">
            <h2 className="font-semibold">Hosting</h2>
            {hosted.map((t) => (
              <p key={t.id}>
                <Link className="underline" to={profilePath(t.id)}>
                  {t.title}
                </Link>{" "}
                · {t.game}
              </p>
            ))}
          </CardContent>
        </Card>
      ) : (
        <p role="status">
          {series.loading || featured.loading
            ? "Loading host profile…"
            : series.error || featured.error || "Host profile unavailable."}
        </p>
      )}
    </main>
  )
}
