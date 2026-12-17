import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { onAuthStateChanged, type User } from "@firebase/auth"
import { Navigate, Outlet, useLocation } from "react-router"
import { auth } from "./firebase"

const Session = createContext<User | null | undefined>(undefined)
export function useSession() {
  return useContext(Session)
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
  return <Outlet key={user.uid} context={user.uid} />
}
