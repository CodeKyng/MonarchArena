import { Connections } from "./Social"
import { TournamentLink } from "@/components/TournamentLink"
import { Navigate } from "react-router"
import { Link, useParams } from "react-router"
import { useDocument, useRecords } from "@/lib/firestore"
import { Panel, Stats } from "./Dashboard"
import { money, type Player } from "./data"

export function playerSummary(p: Player) {
  const prizes = p.tx.filter(t => t.type === "Win" && t.event)
  const wins = new Set(prizes.map(t => t.event))
  return {
    activity: p.joined.map(title => ({title, time: p.joinTimes[title] ?? 0})),
    tag: p.tag, bio: p.bio, role: p.role, games: p.games, socials: p.socials,
    entered: new Set([...p.joined, ...wins, ...p.tx.filter(t => t.type === "Entry Fee").map(t => t.event)]).size,
    won: wins.size, hosted: p.hosted.filter(h => h.status !== "Draft").length,
    winnings: prizes.reduce((sum, t) => sum + t.amount, 0),
  }
}
type Summary = ReturnType<typeof playerSummary>
export function PlayerDetails({p, id}: {p: Summary; id: string}) {
  const networks = ["X", "Discord", "Instagram", "Twitch"]
  return <>
      <Panel title={p.tag}>
        <div className="db-profile">
          <span className="db-avatar">{p.tag.slice(0, 2)}</span>
          <div>
            <b>{p.role}</b>
            <p>{p.bio || "No bio yet."}</p>
          </div>
        </div>
        <Stats
          items={[
            ["Tournaments entered", p.entered],
            ["Recorded tournament wins", p.won],
            ["Tournaments hosted", p.hosted],
            ["Recorded prize winnings", money(p.winnings)],
          ]}
        />
      </Panel>
      <Connections key={id} id={id}/>
      <Panel title="Games joined">
        {p.activity?.length ? <ul>{[...p.activity].sort((a,b) => b.time - a.time).map(e =>
          <li key={e.title}><TournamentLink name={e.title}/>{e.time > 0 && " · " + new Date(e.time).toLocaleDateString()}</li>)}</ul> : <p>No joins recorded.</p>}
      </Panel>
      <Panel title="Player details">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt>Guild role</dt><dd>{p.role || "No role selected"}</dd></div>
          <div><dt>Games I play</dt><dd>{p.games.join(", ") || "No games selected"}</dd></div>
        </dl>
      </Panel>
      <Panel title="Social links">
        {networks.some((_, i) => p.socials[i]) ? (
          <ul className="grid gap-2">
            {networks.map((name, i) => {
              const url = p.socials[i]
              if (!url) return null
              return <li key={name}><strong>{name}</strong>{" "}
                {/^https?:\/\//i.test(url)
                  ? <a className="break-all underline" href={url} target="_blank" rel="noreferrer">{url}</a>
                  : <span className="break-all">{url}</span>}
              </li>
            })}
          </ul>
        ) : <p>No social links added.</p>}
      </Panel>
  </>
}

export function Players() {
  const {records, loading, error} = useRecords<Summary>("arenaPlayerProfiles")
  return <><h1>Players</h1><Panel title="Player profiles">
    {loading ? <p>Loading players…</p> : error ? <p role="alert">{error}</p> :
      Object.entries(records).length ? <ul className="grid gap-3">{Object.entries(records)
        .sort(([, a], [, b]) => a.tag.localeCompare(b.tag))
        .map(([id, player]) => <li key={id}><Link className="underline" to={encodeURIComponent(id)}>{player.tag}</Link> · {player.entered} tournaments</li>)}</ul>
        : <p>No player profiles yet.</p>}
  </Panel></>
}

export function OtherProfile() {
  const {id} = useParams()
  const preview = id?.startsWith("preview:") || id === "sample-arena"
  const {value, loading, error} = useDocument<Summary>(!preview && id && !id.includes("/") ? "arenaPlayerProfiles/" + id : "")
  return <><Link to="/dashboard/players">Back to players</Link><h1>Player profile</h1>
    {id?.startsWith("preview:") || id === "sample-arena" ? <><h2>{id === "sample-arena" ? "MonarchArena" : decodeURIComponent(id.slice(8))}</h2><p>Showcase profile</p><Connections key={id} id={id}/></> : value && id ? <PlayerDetails p={value} id={id}/> : <p role="status">{error || (loading ? "Loading profile…" : "Player profile unavailable.")}</p>}
  </>
}

export function ProfileByTag() {
  const {tag = ""} = useParams()
  const {records, loading, error} = useRecords<Summary>("arenaPlayerProfiles")
  if (loading || error) return <p role="status">{error || "Finding player…"}</p>
  const matches = Object.entries(records).filter(([,p]) => p.tag.toLowerCase() === tag.toLowerCase())
  if (matches.length > 1) return <><h1>Players named {tag}</h1>{matches.map(([id,p]) =>
    <p key={id}><Link to={"/dashboard/players/" + encodeURIComponent(id)}>{p.tag} · {p.bio || p.role} · {p.entered} tournaments</Link></p>)}</>
  return <Navigate replace to={"/dashboard/players/" + encodeURIComponent(matches[0]?.[0] ?? "preview:" + encodeURIComponent(tag))}/>
}
