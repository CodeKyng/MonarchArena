import { useOpponents } from "./Opponents"
import { useEffect, useState } from "react"
import { collectionGroup, onSnapshot } from "@firebase/firestore"
import { useSession } from "@/lib/session"
import { database, documentAt, useRecords } from "@/lib/firestore"
import { GamerTag } from "@/components/GamerTag"
import { TournamentLink } from "@/components/TournamentLink"
import { Link } from "react-router"
import { Follow } from "./Community"

type Kind = "creators" | "series"
export interface Join { title: string; time: number }


export function Connections({id, kind = "creators"}: {id: string; kind?: Kind}) {
  const uid = useSession()!.uid
  const profiles = useOpponents()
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
      {ids.length ? <ul>{ids.map(key => <li key={key}>{profiles.records[key] ? <GamerTag uid={key} tag={profiles.records[key].tag}/> : "Arena member"}</li>)}</ul> : <p>No players yet.</p>}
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
  const following = useRecords<{since?: number}>("arenaFollowers/" + uid + "/creators", true)

  const ids = JSON.stringify(Object.keys(following.records).sort())
  type FeedProfile = {tag: string; activity?: Join[]}
  const [feeds, setFeeds] = useState<Record<string, FeedProfile>>({})
  const [error, setError] = useState("")
  useEffect(() => {
    const stops = (JSON.parse(ids) as string[]).map(id =>
      onSnapshot(documentAt("arenaPlayerProfiles/" + id), snap => {
        const profile = snap.data() as FeedProfile | undefined
        setFeeds(previous => ({...previous, [id]: profile ?? {tag: "", activity: []}}))
        setError("")
      }, err => setError(err.message)))
    return () => stops.forEach(stop => stop())
  }, [uid, ids])
  const entries = Object.keys(following.records).flatMap(id => (feeds[id]?.activity ?? [])
    .filter(join => join.time > (following.records[id].since ?? 0)).map(join => ({...join, id, tag: feeds[id].tag})))
    .sort((a,b) => b.time - a.time)
  return {entries, error: following.error || error, loading: following.loading || Object.keys(following.records).some(id => !feeds[id])}
}

export function JoinNotifications({entries, error, loading}: ReturnType<typeof useJoinActivity>) {
  return <section><h3>Following activity</h3>
    {error ? <p role="alert">{error}</p> :
      entries.length ? <ul className="max-h-64 overflow-auto">{entries.map(e =>
        <li key={e.id + e.title}><Link to={"/dashboard/players/" + encodeURIComponent(e.id)}>{e.tag}</Link> joined <TournamentLink name={e.title}/>.</li>)}</ul> :
        <p>{loading ? "Loading activity…" : "No recent game joins from players you follow."}</p>}
  </section>
}
