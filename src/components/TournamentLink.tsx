import { createContext, useContext, type ReactNode } from "react"
import { Link } from "react-router"
import { events, sampleId } from "@/lib/tournaments"

export interface TournamentRef {
  id: string
  name: string
  game: string
  prize: string
  host?: string
  date?: string
  seriesId?: string
}
export const TournamentNames = createContext<TournamentRef[]>([])
export const profilePath = (id: string) =>
  "/dashboard/community/" + encodeURIComponent(id)
export function seriesFor(t: TournamentRef) {
  if (t.seriesId) return t.seriesId
  if (/^T10[1-9]$|^T11[0-5]$/.test(t.id)) {
    const base = events[(Number(t.id.slice(1)) - 101) % events.length]
    return sampleId(base.title)
  }
  return "admin-" + t.id
}
export function TournamentLink({
  name,
  id,
  tournament,
  children,
}: {
  name: string
  id?: string
  tournament?: TournamentRef
  children?: ReactNode
}) {
  const catalog = useContext(TournamentNames)
  const t = tournament ?? catalog.find((x) => x.name === name)
  const series = id ?? (t ? seriesFor(t) : sampleId(name))
  return (
    <Link className="tournament-link" to={profilePath(series)}>
      {children ?? name}
    </Link>
  )
}
export function NamedActivity({ text }: { text: string }) {
  const catalog = useContext(TournamentNames)
  const matches = [...catalog].sort((a, b) => b.name.length - a.name.length)
  for (const t of matches) {
    const i = text.indexOf(t.name)
    if (i >= 0)
      return (
        <>
          {text.slice(0, i)}
          <TournamentLink name={t.name} tournament={t} />
          {text.slice(i + t.name.length)}
        </>
      )
  }
  if (text.includes("FC 26 Tournament")) {
    const [before, after] = text.split("FC 26 Tournament")
    return (
      <>
        {before}
        <TournamentLink name="Crown Cup">FC 26 Tournament</TournamentLink>
        {after}
      </>
    )
  }
  return text
}
