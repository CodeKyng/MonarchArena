import { useEffect } from "react"
import { deleteDoc, onSnapshot, runTransaction } from "@firebase/firestore"
import { database, documentAt, useRecords } from "@/lib/firestore"
import { initial, playedTournaments } from "./data"
import { playerSummary } from "./Players"

export function useApprovedEntries(uid: string, notify: (message: string) => void) {
  const inbox = useRecords<{active: boolean}>("arenaPlayerWorkspaces/" + uid + "/joinRequests")
  const ids = JSON.stringify(Object.keys(inbox.records).sort())
  useEffect(() => {
    const db = database
    if (!db) return
    const unsubscribe = (JSON.parse(ids) as string[]).map(id => {
      const marker = documentAt("arenaPlayerWorkspaces/" + uid + "/joinRequests/" + id)
      const entry = documentAt("arenaSeries/" + id + "/registrations/" + uid)
      return onSnapshot(entry, snap => {
        const decision = snap.data()?.status
        if (decision === "declined") {
          void deleteDoc(marker).catch(() => notify("Could not clear the declined request."))
          return
        }
        if (decision !== "approved") return
        void runTransaction(db, async tx => {
          const workspace = await tx.get(documentAt("arenaPlayerWorkspaces/" + uid))
          const approval = (await tx.get(entry)).data()
          if (approval?.status !== "approved" || !workspace.exists()) return
          const p = {...initial, ...workspace.data()}
          const { title, fee } = approval
          if (!p.joined.includes(title)) {
            if (fee > 0) throw Error("Paid entries are unavailable until payments are connected.")
            const changes = {
              joined: [...p.joined, title], joinTimes: {...p.joinTimes, [title]: Date.now()},
              lastAdmission: id,
            }
            const player = {...p, ...changes}
            const summary = playerSummary(player)
            tx.update(workspace.ref, changes)
            tx.set(documentAt("arenaPlayerProfiles/" + uid), {...summary, rosterVersion: 1})
            for (const name of playedTournaments(player))
              tx.set(documentAt("arenaRosters/" + name + "/players/" + uid), summary)
          }
          tx.delete(marker)
        }).catch(err => notify(err.message || "Could not complete the approved entry."))
      }, () => notify("Could not load the join request."))
    })
    return () => unsubscribe.forEach(stop => stop())
  }, [uid, ids, notify])
}
