import { useState } from "react"
import { runTransaction } from "@firebase/firestore"
import { database, documentAt, useRecords } from "@/lib/firestore"
import { useSession } from "@/lib/session"
import { Button } from "@/components/ui/button"
import type { Hosted } from "@/pages/privatePages/user/data"

export type JoinRequest = {tag: string; title: string; fee: number; status: "pending" | "approved" | "declined"}

export function JoinRequests({ id, hostId, capacity }: {id: string; hostId?: string; capacity?: number}) {
  const user = useSession()!
  const path = "arenaSeries/" + id
  const requests = useRecords<JoinRequest>(path + "/registrations")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function decide(player: string, approve: boolean) {
    if (!database || busy) return
    setBusy(true)
    setError("")
    try {
      await runTransaction(database, async tx => {
        const ref = documentAt(path + "/registrations/" + player)
        const request = (await tx.get(ref)).data()
        if (request?.status !== "pending") throw Error("This request was already reviewed.")
        if (approve) {
          const series = await tx.get(documentAt(path))
          const counter = series.exists() ? series : await tx.get(documentAt("arenaAdmissionCounts/" + id))
          const max = series.data()?.max ?? capacity
          const seats = counter.data()?.seats ?? 0
          if (!Number.isInteger(max) || seats >= (max ?? 0) || (series.exists() && series.data().status !== "Published"))
            throw Error("Registration is closed or the tournament is full.")
          if (hostId) {
            const workspace = await tx.get(documentAt("arenaPlayerWorkspaces/" + user.uid))
            const hosted = (workspace.data()?.hosted ?? []) as Hosted[]
            const host = hosted.find(h => h.id === hostId)
            if (!host || host.bracket.length || host.players.length >= host.max || host.players.includes(request.tag))
              throw Error("Check the player list and available slots before approving.")
            tx.update(workspace.ref, {hosted: hosted.map(h => h === host ? {...h, players: [...h.players, request.tag]} : h)})
          }
          tx.set(counter.ref, {seats: seats + 1}, {merge: true})
        }
        tx.update(ref, {status: approve ? "approved" : "declined"})
      })
    } catch (err) { setError(err instanceof Error ? err.message : "Could not review request.") }
    finally { setBusy(false) }
  }
  const pending = Object.entries(requests.records).filter(([,r]) => r.status === "pending")
  return <section className="grid gap-3"><h3>Join requests</h3>
    {(requests.error || error) && <p role="alert">{requests.error || error}</p>}
    {requests.loading ? <p>Loading requests…</p> : !requests.error && !pending.length && <p>No pending requests.</p>}
    {pending.map(([uid,r]) => <div key={uid} className="flex flex-wrap items-center gap-2">
      <strong className="mr-auto">{r.tag}</strong>
      <Button disabled={busy} onClick={() => decide(uid,true)}>Approve</Button>
      <Button disabled={busy} variant="outline" onClick={() => decide(uid,false)}>Decline</Button>
    </div>)}
  </section>
}
