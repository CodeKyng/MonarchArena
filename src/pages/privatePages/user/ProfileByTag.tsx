import { Navigate } from "react-router"
import { Link, useParams } from "react-router"
import { useOpponents } from "./Opponents"

export function ProfileByTag() {
  const { tag = "" } = useParams()
  const { records, loading, error } = useOpponents()
  if (loading || error) return <p role="status">{error || "Finding player…"}</p>
  const matches = Object.entries(records).filter(
    ([, p]) => p.tag.toLowerCase() === tag.toLowerCase()
  )
  if (matches.length > 1)
    return (
      <>
        <h1>Players named {tag}</h1>
        {matches.map(([id, p]) => (
          <p key={id}>
            <Link to={"/dashboard/players/" + encodeURIComponent(id)}>
              {p.tag} · {p.bio || p.role} · {p.entered} tournaments
            </Link>
          </p>
        ))}
      </>
    )
  return matches.length ? (
    <Navigate
      replace
      to={"/dashboard/players/" + encodeURIComponent(matches[0][0])}
    />
  ) : (
    <p>You can meet players after joining the same tournament.</p>
  )
}
