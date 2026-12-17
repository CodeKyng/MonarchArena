import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Crown } from "lucide-react"
import { FirebaseError } from "@firebase/app"
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "@firebase/auth"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/firebase"

const errors: Record<string, string> = {
  "auth/invalid-credential": "Check your email and password and try again.",
  "auth/weak-password": "Choose a stronger password and try again.",
  "auth/email-already-in-use": "Try logging in with this email instead.",
  "auth/popup-closed-by-user": "Google sign-in was closed. You can try again.",
  "auth/popup-blocked": "Allow pop-ups for this site to continue with Google.",
  "auth/network-request-failed": "Check your connection and try again.",
  "auth/too-many-requests": "Please wait a moment before trying again.",
}

export default function AuthPage({ signup = false }: { signup?: boolean }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(!auth)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  useEffect(() => {
    if (auth)
      return onAuthStateChanged(auth, (current) => {
        setUser(current)
        setReady(true)
      })
  }, [])

  async function run(action: () => Promise<unknown>) {
    setBusy(true)
    setError("")
    try {
      await action()
    } catch (cause) {
      setError(
        (cause instanceof FirebaseError && errors[cause.code]) ||
          "Authentication could not be completed. Please try again."
      )
    } finally {
      setBusy(false)
    }
  }

  const inputStyle =
    "mt-2 h-11 w-full rounded-lg border border-arena-teal/40 bg-white/60 px-3 outline-arena-teal"
  return (
    <main className="grid min-h-svh bg-arena-cream text-arena-teal lg:grid-cols-2">
      <div className="flex flex-col gap-8 p-6 md:p-10">
        <Link to="/" className="flex w-fit items-center gap-2 font-bold">
          <Crown className="size-8 rounded-lg bg-arena-burgundy p-1.5 text-arena-cream" />{" "}
          MonarchArena
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-5 py-8">
          {!ready ? (
            <p role="status">Checking your session…</p>
          ) : user ? (
            <>
              <h1 className="text-3xl font-bold">You're signed in</h1>
              <p>{user.email ?? user.displayName}</p>
              <Link to="/" className="underline">
                Return to MonarchArena
              </Link>
              <Button
                disabled={busy}
                onClick={() => auth && run(() => signOut(auth!))}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <h1 className="text-center text-3xl font-bold tracking-tight">
                {signup ? "Create your account" : "Log in to MonarchArena"}
              </h1>
              <form
                className="grid gap-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!auth || busy) return
                  const data = new FormData(event.currentTarget)
                  const email = String(data.get("email")).trim()
                  const password = String(data.get("password"))
                  if (signup && password !== data.get("confirm")) {
                    setError("Your passwords must match.")
                    return
                  }
                  const authenticate = signup
                    ? createUserWithEmailAndPassword
                    : signInWithEmailAndPassword
                  void run(() => authenticate(auth!, email, password))
                }}
              >
                <label>
                  Email
                  <input
                    className={inputStyle}
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    className={inputStyle}
                    name="password"
                    type="password"
                    autoComplete={signup ? "new-password" : "current-password"}
                    minLength={signup ? 6 : undefined}
                    required
                  />
                </label>
                {signup && (
                  <label>
                    Confirm password
                    <input
                      className={inputStyle}
                      name="confirm"
                      type="password"
                      autoComplete="new-password"
                      required
                    />
                  </label>
                )}
                <Button
                  type="submit"
                  className="h-11 bg-arena-burgundy text-arena-cream hover:bg-arena-burgundy/90"
                  disabled={busy || !auth}
                >
                  {signup ? "Create account" : "Log in"}
                </Button>
              </form>
              <div className="flex items-center gap-3 text-sm before:h-px before:flex-1 before:bg-arena-teal/25 after:h-px after:flex-1 after:bg-arena-teal/25">
                or
              </div>
              <Button
                variant="outline"
                className="h-11 bg-white text-arena-teal dark:bg-white dark:hover:bg-arena-peach"
                disabled={busy || !auth}
                onClick={() =>
                  auth &&
                  run(() => signInWithPopup(auth!, new GoogleAuthProvider()))
                }
              >
                Continue with Google
              </Button>
              <p className="text-center text-sm">
                {signup ? "Already have an account?" : "New to MonarchArena?"}{" "}
                <Link
                  className="font-semibold underline"
                  to={signup ? "/login" : "/signup"}
                >
                  {signup ? "Log in" : "Sign up"}
                </Link>
              </p>
            </>
          )}
          {!auth && (
            <p role="status" className="text-center text-sm">
              Account access will be available once Firebase is connected.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-arena-burgundy">
              {error}
            </p>
          )}
        </div>
      </div>
      <div className="relative hidden bg-arena-teal lg:block">
        <img
          src="https://images.unsplash.com/photo-1611996575749-79a3a250f948?auto=format&fit=crop&w=1400&q=85"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    </main>
  )
}

