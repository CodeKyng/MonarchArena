import { createContext, useContext, useEffect, useState } from "react"
import { onSnapshot } from "@firebase/firestore"
import { collectionAt, database } from "@/lib/firestore"
import type { playerSummary } from "./Players"

type Records = Record<string, ReturnType<typeof playerSummary>>
const empty = { records: {} as Records, loading: false, error: "" }
export const Opponents = createContext(empty)
export const useOpponents = () => useContext(Opponents)

export function useTournamentRosters(uid: string, titles: string[]) {
  const key = JSON.stringify([uid, ...titles])
  const [state, setState] = useState({...empty, key: ""})
  useEffect(() => {
    const [, ...events] = JSON.parse(key) as string[]
    const groups = new Map<string, Records>()
    if (!database || !events.length) return
    const stops = events.map(title => onSnapshot(
        collectionAt("arenaRosters/" + title + "/players"),
        snap => {
          groups.set(title, Object.fromEntries(snap.docs.map(d => [d.id, d.data() as Records[string]])))
          setState({key, records: Object.assign({}, ...groups.values()), loading: groups.size < events.length, error: ""})
        }, err => setState({...empty, key, error: err.message})
      ))
    return () => stops.forEach(stop => stop())
  }, [key])
  return state.key === key ? state : {...empty, loading: !!database && titles.length > 0}
}
