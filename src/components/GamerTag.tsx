import { useOpponents } from "@/pages/privatePages/user/Opponents"
import { useSession } from "@/lib/session"
import { Link } from "react-router"

export function GamerTag({tag, uid}: {tag: string; uid?: string}) {
  const {records} = useOpponents()
  const viewer = useSession()
  if (uid ? uid !== viewer?.uid && !records[uid] : !Object.values(records).some(p => p.tag.toLowerCase() === tag.toLowerCase())) return <span>{tag}</span>
  const path = uid ? "players/" + encodeURIComponent(uid) : "gamer/" + encodeURIComponent(tag)
  return <Link className="underline decoration-current/40 underline-offset-2" to={"/dashboard/" + path}>{tag}</Link>
}
