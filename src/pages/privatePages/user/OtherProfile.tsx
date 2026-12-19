import { Navigate } from "react-router"
import { useParams } from "react-router"
import { useDocument } from "@/lib/firestore"
import { useOpponents } from "./Opponents"
import { useSession } from "@/lib/session"

import { PlayerDetails, type Summary } from "./Players"
export function OtherProfile() {
  const { id } = useParams()
  const uid = useSession()!.uid
  const { records, loading, error } = useOpponents()
  const follow = useDocument<{ active: boolean }>(
    id && !id.includes("/") && id !== uid && !records[id]
      ? "arenaFollowers/" + uid + "/creators/" + id
      : ""
  )
  const followed = useDocument<Summary>(
    follow.value?.active ? "arenaPlayerProfiles/" + id : ""
  )
  if (followed.value && id)
    return <PlayerDetails key={id} p={followed.value} id={id} />
  if (id === uid) return <Navigate replace to="/dashboard/profile" />
  if (id && records[id])
    return <PlayerDetails key={id} p={records[id]} id={id} />
  return (
    <p role="status">
      {error ||
        followed.error ||
        (loading || follow.loading || followed.loading
          ? "Loading profile…"
          : "You can meet players after joining the same tournament.")}
    </p>
  )
}
