import { SessionProvider, RequireLogin } from "@/lib/session"
import { lazy, Suspense } from "react"
import { BrowserRouter, Route, Routes } from "react-router"

import LandingPage from "@/pages/publicPages/LandingPage"
import LazyLoadingPage from "@/pages/publicPages/LazyLoadingPage"
import NotFoundPage from "@/pages/publicPages/NotFoundPage"

const HostProfile = lazy(() => import("@/pages/publicPages/HostProfile"))
const AuthPage = lazy(() => import("@/pages/publicPages/AuthPage"))

const Admin = lazy(() => import("@/pages/privatePages/admin/Admin"))
const Dashboard = lazy(() => import("@/pages/privatePages/user/Dashboard"))

export function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Suspense fallback={<LazyLoadingPage />}>
          <Routes>
            <Route element={<RequireLogin />}>
              <Route path="/admin/*" element={<Admin />} />
              <Route path="/dashboard/*" element={<Dashboard />} />
            </Route>
            <Route path="/hosts/:seriesId" element={<HostProfile />} />
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage key="login" />} />
            <Route path="/signup" element={<AuthPage key="signup" signup />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </SessionProvider>
    </BrowserRouter>
  )
}

export default App
