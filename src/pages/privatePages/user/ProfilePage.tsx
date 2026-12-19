import { PlayerDetails, playerSummary } from "./Players"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArenaDialog } from "@/components/ArenaDialog"
import { useSession } from "@/lib/session"
import { useState } from "react"
import { type Props } from "./dashboard-parts"
import { games } from "./data"

export function ProfilePage({ p, edit, notify }: Props) {
  const uid = useSession()!.uid
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const networks = ["X", "Discord", "Instagram", "Twitch"]
  return (
    <>
      <PlayerDetails
        id={uid}
        p={playerSummary(p)}
        onEdit={() => {
          setError("")
          setEditing(true)
        }}
      />
      {editing && (
        <ArenaDialog
          title="Edit Profile"
          close={() => {
            if (!saving) setEditing(false)
          }}
        >
          <form
            className="db-form"
            onSubmit={async (e) => {
              e.preventDefault()
              if (saving) return
              const d = new FormData(e.currentTarget)
              const tag = String(d.get("tag")).trim()
              if (!tag) {
                setError("Enter a gamer tag.")
                return
              }
              setSaving(true)
              setError("")
              try {
                const saved = await edit({
                  tag,
                  bio: String(d.get("bio")),
                  role: String(d.get("role")),
                  games: d.getAll("games").map(String),
                  socials: networks.map((k) => String(d.get(k))),
                })
                if (!saved) {
                  setError(
                    "Could not save your profile. Review your changes and try again."
                  )
                  return
                }
                setEditing(false)
                notify("Profile saved.")
              } finally {
                setSaving(false)
              }
            }}
          >
            <div className="grid gap-4">
              <label>
                Gamer tag
                <Input
                  pattern={".*\\S.*"}
                  title="Enter a gamer tag with at least one visible character"
                  name="tag"
                  defaultValue={p.tag}
                  maxLength={32}
                  required
                />
              </label>
              <label>
                Bio
                <textarea name="bio" defaultValue={p.bio} />
              </label>
              <h3>Games I play</h3>
              <div className="db-chips">
                {games.map((g) => (
                  <label key={g}>
                    <input
                      type="checkbox"
                      name="games"
                      value={g}
                      defaultChecked={p.games.includes(g)}
                    />
                    {g}
                  </label>
                ))}
              </div>
              <label>
                My role
                <select name="role" defaultValue={p.role}>
                  {[
                    "Combatant",
                    "Hunter",
                    "Alchemist",
                    "Explorer",
                    "Escort",
                  ].map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <div className="db-social">
                {networks.map((n, i) => (
                  <label key={n}>
                    {n}
                    <Input
                      name={n}
                      type="url"
                      placeholder="https://"
                      defaultValue={p.socials[i]}
                    />
                  </label>
                ))}
              </div>
            </div>
            {error && <p role="alert">{error}</p>}
            <div className="db-line">
              <Button type="submit" disabled={saving} className="db-gold">
                {saving ? "Saving…" : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </ArenaDialog>
      )}
    </>
  )
}
