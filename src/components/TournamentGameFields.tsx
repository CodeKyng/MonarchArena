import { useState } from "react"
import { formats, launchGames } from "@/lib/game-formats"

export function TournamentGameFields() {
  const [mode, setMode] = useState("")
  return <>
    <label>Game<select name="game" required defaultValue="">
      <option value="" disabled>Select game</option>
      {launchGames.map(game => <option key={game}>{game}</option>)}
    </select></label>
    <label>Mode<select name="mode" required value={mode} onChange={e => setMode(e.target.value)}>
      <option value="" disabled>Select mode</option>
      {Object.keys(formats).map(value => <option key={value}>{value}</option>)}
    </select></label>
    <label>Match format<select key={mode} name="format" required disabled={!mode} defaultValue="">
      <option value="" disabled>Select format</option>
      {formats[mode]?.map(value => <option key={value}>{value}</option>)}
    </select></label>
  </>
}
