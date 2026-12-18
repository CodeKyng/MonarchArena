import { useEffect, useState } from "react"
import { collectionGroup, onSnapshot } from "@firebase/firestore"
import { useSession } from "@/lib/session"
import { database, useRecords } from "@/lib/firestore"
import { GamerTag } from "@/components/GamerTag"
import { TournamentLink } from "@/components/TournamentLink"
import { Follow } from "./Community"

type Kind = "creators" | "series"
export interface Join { title: string; time: number }
interface Profile { tag: string; activity?: Join[] }

export function Connections({id, kind = "creators"}: {id: string; kind?: Kind}) {
  const uid = useSession()!.uid
  const profiles = useRecords<Profile>("arenaPlayerProfiles")
  const following = useRecords(kind === "creators" ? "arenaFollowers/" + id + "/creators" : "")
  const [followers, setFollowers] = useState<string[]>()
  const [error, setError] = useState("")
  useEffect(() => {
    if (!database) return
    return onSnapshot(collectionGroup(database, kind), snap => {
      setFollowers(snap.docs.filter(d => d.id === id && d.ref.parent.parent?.parent.id === "arenaFollowers")
        .map(d => d.ref.parent.parent!.id))
    }, e => setError(e.message))
  }, [id, kind])
  function list(label: string, ids: string[]) {
    return <details><summary>{ids.length} {label}</summary>
      {ids.length ? <ul>{ids.map(key => <li key={key}><GamerTag uid={key} tag={profiles.records[key]?.tag ?? (key.startsWith("preview:") ? key.slice(8) : "Player profile")}/></li>)}</ul> : <p>No players yet.</p>}
    </details>
  }
  return <section className="db-panel">
    <h2>Community</h2>
    {error || following.error ? <p role="alert">{error || following.error}</p> : <>
      {followers ? list("followers", followers) : <p>Loading followers…</p>}
      {kind === "creators" && !following.loading && list("following", Object.keys(following.records))}
    </>}
    {kind === "creators" && uid !== id && <Follow kind={kind} id={id}/>}
  </section>
}

export function useJoinActivity() {
  const uid = useSession()!.uid
  const following = useRecords<{since?: number}>("arenaFollowers/" + uid + "/creators")
  const profiles = useRecords<Profile>("arenaPlayerProfiles")
  const entries = Object.keys(following.records).flatMap(id => (profiles.records[id]?.activity ?? [])
    .filter(join => join.time > (following.records[id].since ?? 0)).map(join => ({...join, id, tag: profiles.records[id].tag})))
    .sort((a,b) => b.time - a.time)
  return {entries, error: following.error || profiles.error, loading: following.loading || profiles.loading}
}

export function JoinNotifications({entries, error, loading}: ReturnType<typeof useJoinActivity>) {
  return <section><h3>Following activity</h3>
    {error ? <p role="alert">{error}</p> :
      entries.length ? <ul className="max-h-64 overflow-auto">{entries.map(e =>
        <li key={e.id + e.title}><GamerTag uid={e.id} tag={e.tag}/> joined <TournamentLink name={e.title}/>.</li>)}</ul> :
        <p>{loading ? "Loading activity…" : "No recent game joins from players you follow."}</p>}
  </section>
}
