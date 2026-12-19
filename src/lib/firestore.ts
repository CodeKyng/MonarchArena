import { useEffect, useState } from "react"
import {
  getFirestore,
  doc,
  collection,
  onSnapshot,
  type DocumentData,
} from "@firebase/firestore"
import { auth } from "./firebase"
export const database = auth ? getFirestore(auth.app) : null
export function documentAt(path: string) {
  if (!database) throw Error("Firebase configuration is missing.")
  return doc(database, path)
}
export function collectionAt(path: string) {
  if (!database) throw Error("Firebase configuration is missing.")
  return collection(database, path)
}
type Snapshot<T> = { path: string; value: T; error: string }
export function useDocument<T>(path: string) {
  const [snapshot, save] = useState<Snapshot<T | null>>()
  useEffect(() => {
    if (!database || !path) return
    return onSnapshot(
      documentAt(path),
      (s) => save({ path, value: (s.data() as T) ?? null, error: "" }),
      (e) => save({ path, value: null, error: e.message })
    )
  }, [path])
  const current = snapshot?.path === path ? snapshot : undefined
  return {
    value: current?.value ?? null,
    loading: !!database && !!path && !current,
    error: current?.error ?? "",
  }
}
export function useRecords<T>(path: string, confirmedOnly = false) {
  const [snapshot, save] = useState<Snapshot<Record<string, T>>>()
  useEffect(() => {
    if (!database || !path) return
    return onSnapshot(
      collectionAt(path),
      { includeMetadataChanges: confirmedOnly },
      (snap) => {
        if (confirmedOnly && (snap.metadata.hasPendingWrites || snap.metadata.fromCache)) return
        save({
          path,
          value: Object.fromEntries(
            snap.docs.map((d) => [d.id, d.data() as DocumentData as T])
          ),
          error: "",
        })
      },
      (e) => save({ path, value: {}, error: e.message })
    )
  }, [path, confirmedOnly])
  const current = snapshot?.path === path ? snapshot : undefined
  return {
    records: current?.value ?? {},
    loading: !!database && !!path && !current,
    error: current?.error ?? "",
  }
}
