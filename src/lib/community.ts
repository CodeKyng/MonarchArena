import { runTransaction } from "@firebase/firestore"
import { database, documentAt } from "./firestore"
import { auth } from "./firebase"
import { events, sampleId } from "./tournaments"
import type { Hosted } from "@/pages/privatePages/user/data"

export interface Series {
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
export { sampleId } from "./tournaments"
export const samples: Record<string, Series> = Object.fromEntries(
  events.map((e) => [
    sampleId(e.title),
    {
      owner: "sample-arena",
      creator: "MonarchArena",
      source: "sample",
      title: e.title,
      game: e.game,
      bio: e.game + " tournament · " + e.prize + " prize pool.",
      avatar: "/monarch-crest.png",
      cover: e.image,
      firstDate: e.time + " WAT",
    },
  ])
)
export const hostedId = (uid: string, id: string) => uid + "_" + id
export async function publishPage(h: Hosted, creator: string, createInWorkspace?: Hosted[]) {
  const uid = auth?.currentUser?.uid
  if (!uid) throw Error("Sign in to publish.")
  const id = hostedId(uid, h.id)
  const series: Series = {
    owner: uid,
    creator,
    source: h.id,
    title: h.title,
    game: h.game,
    bio: h.rules,
    ...(h.prizeFormat && { prizeFormat: h.prizeFormat }),
    avatar: "",
    cover: "",
    firstDate: new Date(h.date).toISOString(),
  }
  if (!database) throw Error("Firebase configuration is missing.")
  const ref = documentAt("arenaSeries/" + id)
  await runTransaction(database, async (tx) => {
    const doc = await tx.get(ref)
    if (createInWorkspace) {
      const workspaceRef = documentAt("arenaPlayerWorkspaces/" + uid)
      const workspace = await tx.get(workspaceRef)
      const hosted: Hosted[] = workspace.data()?.hosted ?? createInWorkspace
      if (!hosted.some(entry => entry.id === h.id)) {
        tx.set(workspaceRef, {hosted: [h, ...hosted]}, {merge: true})
      }
    }
    if (!doc.exists()) tx.set(ref, series)
  })
  return id
}
