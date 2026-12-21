import { useDocument } from "./firestore"
import { signOut } from "@firebase/auth"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { onAuthStateChanged, onIdTokenChanged, type User } from "@firebase/auth"
import { Navigate, Outlet, useLocation } from "react-router"
import { auth } from "./firebase"

const Session = createContext<User | null | undefined>(undefined)
export function useSession() {
  return useContext(Session)
}

/** true | false while known; undefined while the ID token / claim is loading */
export function useSuperAdminClaim() {
  const user = useSession()
  const [isAdmin, setIsAdmin] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    if (!auth || user === undefined) {
      setIsAdmin(undefined)
      return
    }
    if (!user) {
      setIsAdmin(false)
      return
    }

    let generation = 0
    const unsub = onIdTokenChanged(auth, async (current) => {
      const n = ++generation
      if (!current) {
        if (n === generation) setIsAdmin(false)
        return
      }
      try {
        const { claims } = await current.getIdTokenResult()
        if (n === generation) setIsAdmin(claims.superAdmin === true)
      } catch {
        if (n === generation) setIsAdmin(false)
      }
    })

    return () => {
      generation++
      unsub()
    }
  }, [user])

  return isAdmin
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(
    auth ? undefined : null
  )
  useEffect(() => {
    if (auth) return onAuthStateChanged(auth, setUser, () => setUser(null))
  }, [])
  return <Session.Provider value={user}>{children}</Session.Provider>
}

export function RequireLogin() {
  const user = useSession()
  const moderation = useDocument<{ status?: string; reason?: string }>(
    user ? "arenaModeration/" + user.uid : ""
  )
  const { pathname, search, hash } = useLocation()
  if (user === undefined)
    return (
      <p role="status" className="p-6">
        Checking your session…
      </p>
    )
  if (!user)
    return (
      <Navigate
        replace
        to="/login"
        state={{ returnTo: pathname + search + hash }}
      />
    )
  if (
    moderation.value?.status === "Banned" ||
    moderation.value?.status === "Suspended"
  )
    return (
      <main className="p-6">
        <h1>Account {moderation.value.status.toLowerCase()}</h1>
        <p>{moderation.value.reason}</p>
        <button onClick={() => auth && signOut(auth)}>Log out</button>
      </main>
    )
  return <Outlet key={user.uid} context={user.uid} />
}

/** Player workspace only — superAdmins are sent to /admin */
export function RequirePlayer() {
  const isAdmin = useSuperAdminClaim()
  if (isAdmin === undefined)
    return (
      <p role="status" className="p-6">
        Checking your access…
      </p>
    )
  if (isAdmin) return <Navigate to="/admin" replace />
  return <Outlet />
}

/** Admin workspace only — regular users are sent to /dashboard */
export function RequireAdmin() {
  const isAdmin = useSuperAdminClaim()
  if (isAdmin === undefined)
    return (
      <p role="status" className="p-6">
        Checking admin access…
      </p>
    )
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
