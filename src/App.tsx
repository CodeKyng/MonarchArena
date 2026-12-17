import { lazy, Suspense } from "react"
import { BrowserRouter, Link, Route, Routes } from "react-router"

import LandingPage from "@/pages/publicPages/LandingPage"

const AuthPage = lazy(() => import("@/pages/publicPages/AuthPage"))

export function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <p role="status" className="p-6">
            Loading page…
          </p>
        }
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage key="login" />} />
          <Route path="/signup" element={<AuthPage key="signup" signup />} />
          <Route
            path="*"
            element={
              <main className="mx-auto max-w-xl px-6 py-24">
                <h1 className="mb-4 text-3xl font-semibold">Page not found</h1>
                <Link className="underline" to="/">
                  Return to MonarchArena
                </Link>
              </main>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
