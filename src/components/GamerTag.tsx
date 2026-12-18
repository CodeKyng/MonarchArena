import { Link } from "react-router"

export function GamerTag({tag, uid}: {tag: string; uid?: string}) {
  const path = uid ? "players/" + encodeURIComponent(uid) : "gamer/" + encodeURIComponent(tag)
  return <Link className="underline decoration-current/40 underline-offset-2" to={"/dashboard/" + path}>{tag}</Link>
}
