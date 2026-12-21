import { ArrowLeft, ArrowRight, Crown, Eye, EyeOff } from "lucide-react"
import { Card } from "@/components/ui/card"
import "./account.css"
import { useSession } from "@/lib/session"
import { useEffect, useState } from "react"
import { Link, Navigate, useLocation, useSearchParams } from "react-router"
import { FirebaseError } from "@firebase/app"
import {
  createUserWithEmailAndPassword,
  type User,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "@firebase/auth"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/firebase"
import LazyLoadingPage from "@/pages/publicPages/LazyLoadingPage"

const errors: Record<string, string> = {
  "auth/invalid-credential": "Check your email and password and try again.",
  "auth/weak-password": "Choose a stronger password and try again.",
  "auth/email-already-in-use": "Try logging in with this email instead.",
  "auth/popup-closed-by-user": "Google sign-in was closed. You can try again.",
  "auth/popup-blocked":
    "Your browser blocked the Google window. Allow pop-ups for this site in the address bar, then click the Google button again.",
  "auth/network-request-failed": "Check your connection and try again.",
  "auth/too-many-requests": "Please wait a moment before trying again.",
}

function AccountHome({ user }: { user: User }) {
  const [home, setHome] = useState("")
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    user.getIdTokenResult(true).then(
      ({ claims }) => {
        if (active)
          setHome(claims.superAdmin === true ? "/admin" : "/dashboard")
      },
      () => {
        if (active) setHome("error")
      }
    )
    return () => {
      active = false
    }
  }, [user, attempt])
  if (home === "error")
    return (
      <main className="p-6">
        <p>Could not verify account access.</p>
        <Button
          onClick={() => {
            setHome("")
            retry((n) => n + 1)
          }}
        >
          Try again
        </Button>
      </main>
    )
  return home ? <Navigate to={home} replace /> : <LazyLoadingPage />
}

export default function AuthPage({ signup = false }: { signup?: boolean }) {
  const [params] = useSearchParams()
  const user = useSession()
  const ready = user !== undefined
  const { state } = useLocation()
  const target = state?.returnTo
  const destination =
    typeof target === "string" &&
    /^\/(dashboard|admin)(?:[/?#]|$)/.test(target)
      ? target
      : params.get("continue") === "admin"
        ? "/admin"
        : undefined
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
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

  function openGooglePopup() {
    if (!auth || locked) return
    const session = auth
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: "select_account" })
    void run(() => signInWithPopup(session, provider))
  }

  if (user === undefined) return <LazyLoadingPage />
  if (user)
    return destination ? (
      <Navigate to={destination} replace />
    ) : (
      <AccountHome key={user.uid} user={user} />
    )
  const other = signup ? "/login" : "/signup"
  const label = signup ? "Create account" : "Log in"
  const locked = busy || !auth || !ready
  const switchLink = (
    <Link className="auth-link" to={other} state={{ returnTo: destination }}>
      {signup ? "Log in" : "Sign up"}
    </Link>
  )
  return (
    <main
      className={
        "account-page " + (signup ? "account-register" : "account-login")
      }
    >
      <header className="account-header">
        <Link className="account-brand" to="/">
          <img src="/monarch-crest.png" width="38" height="38" alt="" />
          Monarch<span>Arena</span>
        </Link>
        <Link to="/" className="auth-link">
          <ArrowLeft size={15} /> Back to arena
        </Link>
      </header>
      <div className="account-stage">
        {signup && (
          <aside className="account-art">
            <img src="/monarch-crest.png" alt="" />
            <div>
              <Crown size={22} />
              <h2>Your place in the arena.</h2>
              <p>
                Follow tournament series, compete in matches, or host a bracket
                of your own.
              </p>
            </div>
          </aside>
        )}
        <Card className="account-card">
          <header>
            {!signup && (
              <img className="login-crest" src="/monarch-crest.png" alt="" />
            )}
            <h1>{signup ? "Create your account" : "Welcome back"}</h1>
            <p>
              {signup
                ? "Join MonarchArena with Google or your email."
                : "Log in to your MonarchArena account."}
            </p>
          </header>
          <Button
            className="account-google"
            variant="outline"
            disabled={locked}
            type="button"
            aria-haspopup="dialog"
            onClick={openGooglePopup}
          >
            <img src="/google-g.svg" alt="" width="18" height="18" />
            {signup ? "Sign up with Google" : "Sign in with Google"}
          </Button>
          <div className="account-divider">or use email</div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (locked || !auth) return
              const fields = new FormData(e.currentTarget)
              const password = String(fields.get("password"))
              if (signup && password !== fields.get("confirm")) {
                setError("Your passwords must match.")
                return
              }
              const submit = signup
                ? createUserWithEmailAndPassword
                : signInWithEmailAndPassword
              void run(() =>
                submit(auth!, String(fields.get("email")).trim(), password)
              )
            }}
          >
            <label>
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </label>
            <PasswordField signup={signup} />
            {signup && <PasswordField signup confirm />}
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <Button className="account-submit" type="submit" disabled={locked}>
              {busy ? "Please wait…" : label}
              <ArrowRight size={16} />
            </Button>
          </form>
          {!auth && (
            <p className="account-status" role="status">
              Account access is awaiting Firebase setup.
            </p>
          )}
          <footer>
            {signup ? "Already have an account?" : "New to MonarchArena?"}{" "}
            {switchLink}
          </footer>
        </Card>
      </div>
    </main>
  )
}

function PasswordField({
  signup,
  confirm = false,
}: {
  signup: boolean
  confirm?: boolean
}) {
  const [visible, show] = useState(false)
  const label = confirm ? "Confirm password" : "Password"
  return (
    <div className="account-field">
      <label htmlFor={confirm ? "confirm" : "password"}>{label}</label>
      <div className="account-secret">
        <input
          id={confirm ? "confirm" : "password"}
          name={confirm ? "confirm" : "password"}
          type={visible ? "text" : "password"}
          autoComplete={signup ? "new-password" : "current-password"}
          minLength={signup ? 6 : undefined}
          required
        />
        <button
          type="button"
          aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
          aria-pressed={visible}
          onClick={() => show(!visible)}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  )
}
