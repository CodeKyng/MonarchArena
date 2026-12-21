import { useState } from "react"
import { Link } from "react-router"
import { Avatar, DropdownMenu } from "radix-ui"
import { Home, LogOut, ShieldCheck } from "lucide-react"
import { signOut } from "@firebase/auth"
import { auth } from "@/lib/firebase"
import { useSession } from "@/lib/session"

export function AdminAccountMenu({
  name,
  notify,
}: {
  name: string
  notify?: (message: string) => void
}) {
  const user = useSession()
  const [busy, setBusy] = useState(false)
  const initials =
    Array.from(name.trim())
      .slice(0, 2)
      .join("")
      .toUpperCase() || "AD"

  async function logout() {
    if (!auth || busy) return
    setBusy(true)
    try {
      await signOut(auth)
    } catch {
      setBusy(false)
      notify?.("Could not log out. Please try again.")
    }
  }

  const itemStyle =
    "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-violet-900"

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="ad-avatar-trigger"
        aria-label="Open admin account menu"
        disabled={busy}
      >
        <Avatar.Root className="ad-person">
          {user?.photoURL && (
            <Avatar.Image
              src={user.photoURL}
              alt=""
              className="size-full object-cover rounded-[10px]"
            />
          )}
          <Avatar.Fallback asChild>
            <i>{initials}</i>
          </Avatar.Fallback>
        </Avatar.Root>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={8}
          className="z-50 min-w-44 rounded-lg border border-violet-400/30 bg-[#211829] p-1 text-stone-100 shadow-xl"
        >
          <div className="ad-menu-identity">
            <ShieldCheck size={14} />
            <div>
              <strong>{name}</strong>
              <small>Super Admin</small>
            </div>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-violet-400/20" />
          <DropdownMenu.Item asChild className={itemStyle}>
            <Link to="/">
              <Home size={16} /> Arena home
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={itemStyle} onSelect={logout}>
            <LogOut size={16} /> Log out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
