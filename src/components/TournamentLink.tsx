import { createContext, useContext, type ReactNode } from "react"
import { Link } from "react-router"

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
  const series = id ?? (t ? seriesFor(t) : undefined)
  if (!series) return <>{children ?? name}</>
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
  return text
}
