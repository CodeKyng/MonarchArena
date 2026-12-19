import { useState } from "react"
import { Link } from "react-router"
import { Avatar, DropdownMenu } from "radix-ui"
import { LogOut, UserRound } from "lucide-react"
import { signOut } from "@firebase/auth"
import { auth } from "@/lib/firebase"
import { useSession } from "@/lib/session"

export function PlayerAccountMenu({ tag, notify }: { tag: string; notify: (message: string) => void }) {
  const player = useSession()
  const [busy, setBusy] = useState(false)
  async function logout() {
    if (!auth || busy) return
    setBusy(true)
    try {
      await signOut(auth)
    } catch {
      setBusy(false)
      notify("Could not log out. Please try again.")
    }
  }
  const itemStyle = "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-violet-900"
  return <DropdownMenu.Root>
    <DropdownMenu.Trigger className="db-avatar" aria-label="Open account menu" disabled={busy}>
      <Avatar.Root className="grid size-full place-items-center overflow-hidden rounded-full">
        {player?.photoURL && <Avatar.Image src={player.photoURL} alt="" className="size-full object-cover" />}
        <Avatar.Fallback>{Array.from(tag.trim()).slice(0, 2).join("").toUpperCase() || <UserRound size={18} />}</Avatar.Fallback>
      </Avatar.Root>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content align="end" sideOffset={8} collisionPadding={8}
        className="z-50 min-w-40 rounded-lg border border-violet-400/30 bg-[#211829] p-1 text-stone-100 shadow-xl">
        <DropdownMenu.Item asChild className={itemStyle}>
          <Link to="/dashboard/profile"><UserRound size={16} /> Profile</Link>
        </DropdownMenu.Item>
        <DropdownMenu.Item className={itemStyle} onSelect={logout}><LogOut size={16} /> Log out</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
}
