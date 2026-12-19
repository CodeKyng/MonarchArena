import { gameImage } from "./game-image"
import { runTransaction } from "@firebase/firestore"
import { database, documentAt } from "./firestore"
import { auth } from "./firebase"
import type { Hosted } from "@/pages/privatePages/user/data"

export interface Series {
  prize?: number | string
  placements?: Hosted["placements"]
  winner?: string
  rounds?: Hosted["rounds"]
  mode?: string
  format?: string
  fee?: number
  seats?: number
  max?: number
  status?: string
  prizeFormat?: string
  owner: string
  creator: string
  source: string
  title: string
  game: string
  bio: string
  avatar: string
  cover: string
  firstDate: string
}
export interface Edition {
  date: string
  name: string
}
export interface Post {
  body: string
  time: number
}
export const hostedId = (uid: string, id: string) => uid + "_" + id
export async function publishPage(h: Hosted, creator: string, createInWorkspace?: Hosted[]) {
  const uid = auth?.currentUser?.uid
  if (!uid) throw Error("Sign in to publish.")
  const id = hostedId(uid, h.id)
  const series: Series = {
    owner: uid,
    creator,
    source: h.id,
    prize: h.prize,
    fee: h.fee,
    max: h.max,
    status: h.status,
    title: h.title,
    game: h.game,
    ...(h.mode && h.format && {mode: h.mode, format: h.format}),
    bio: h.rules,
    ...(h.prizeFormat && { prizeFormat: h.prizeFormat }),
    avatar: "",
    cover: gameImage(h.game),
    firstDate: new Date(h.date).toISOString(),
  }
  if (!database) throw Error("Firebase configuration is missing.")
  const ref = documentAt("arenaSeries/" + id)
  await runTransaction(database, async (tx) => {
    const doc = await tx.get(ref)
    const workspaceRef = documentAt("arenaPlayerWorkspaces/" + uid)
    const workspace = await tx.get(workspaceRef)
    if (createInWorkspace) {
      const hosted: Hosted[] = workspace.data()?.hosted ?? createInWorkspace
      if (!hosted.some(entry => entry.id === h.id)) {
        tx.set(workspaceRef, {hosted: [h, ...hosted]}, {merge: true})
      }
    }
    tx.set(documentAt("arenaHostProfiles/" + uid), {tag: creator, bio: workspace.data()?.bio ?? ""})
    if (!doc.exists()) tx.set(ref, series)
    else tx.update(ref, {fee: h.fee, max: h.max, status: h.status})
  })
  return id
}
