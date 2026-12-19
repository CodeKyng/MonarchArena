import { useOpponents } from "./Opponents"
import "./player-profile.css"
import { GamerTag } from "@/components/GamerTag"
import { Connections } from "./Social"
import { seriesFor, type TournamentRef } from "@/components/TournamentLink"
import type { Hosted } from "./data"
import { useEffect, useState, type FormEvent } from "react"
import { Link, useParams, useSearchParams } from "react-router"
import { addDoc, setDoc, deleteDoc, updateDoc } from "@firebase/firestore"
import {
  database,
  collectionAt,
  documentAt,
  useDocument,
  useRecords,
} from "@/lib/firestore"
import { Crown, ThumbsUp, ThumbsDown } from "lucide-react"
import { useSession } from "@/lib/session"
import {
  samples,
  hostedId,
  sampleId,
  type Series,
  type Post,
  type Edition,
} from "@/lib/community"

const href = (id: string) => "/dashboard/community/" + encodeURIComponent(id)
export const pageHref = href
const displayDate = (v: string) =>
  Number.isNaN(Date.parse(v))
    ? v
    : new Date(v).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
function useAction() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false)
  async function run(f: () => Promise<unknown>) {
    setError("")
    setBusy(true)
    try {
      await f()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save changes.")
    } finally {
      setBusy(false)
    }
  }
  return { run, busy, error }
}
export function Follow({ kind, id }: { kind: "series" | "creators"; id: string }) {
  const user = useSession()!
  const path = "arenaFollowers/" + user.uid + "/" + kind
  const { records, error, loading } = useRecords<{ active: boolean }>(path)
  const action = useAction()
  const active = !!records[id]
  return (
    <span>
      <button
        className="db-action"
        aria-pressed={active}
        disabled={!database || action.busy || loading || !!error}
        onClick={() =>
          action.run(() =>
            active
              ? deleteDoc(documentAt(path + "/" + id))
              : setDoc(documentAt(path + "/" + id), { active: true, since: Date.now() })
          )
        }
      >
        {active ? "Unfollow" : "Follow"}{" "}
        {kind === "series" ? "tournament" : "player"}
      </button>
      {(action.error || error) && (
        <small role="alert">{action.error || error}</small>
      )}
    </span>
  )
}
function Vote({ series, post }: { series: string; post: string }) {
  const uid = useSession()!.uid,
    path = "arenaSeries/" + series + "/posts/" + post + "/votes"
  const { records, loading, error } = useRecords<{ value: number }>(path),
    action = useAction()
  return (
    <div className="db-line">
      <strong aria-label="Post score">
        {Object.values(records).reduce((n, v) => n + v.value, 0)}
      </strong>
      {([1, -1] as const).map((v) => (
        <button
          key={v}
          disabled={loading || action.busy || !!error}
          aria-pressed={records[uid]?.value === v}
          aria-label={v === 1 ? "Upvote" : "Downvote"}
          onClick={() =>
            action.run(() =>
              records[uid]?.value === v
                ? deleteDoc(documentAt(path + "/" + uid))
                : setDoc(documentAt(path + "/" + uid), { value: v })
            )
          }
        >
          {v === 1 ? <ThumbsUp size={16} /> : <ThumbsDown size={16} />}
        </button>
      ))}
      {(error || action.error) && (
        <small role="alert">{error || action.error}</small>
      )}
    </div>
  )
}
async function photo(file: File, max: number) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 8 * 1024 * 1024
  )
    throw Error("Choose a PNG, JPEG or WebP under 8 MB.")
  const image = await createImageBitmap(file)
  try {
    const ratio = Math.min(1, max / Math.max(image.width, image.height)),
      canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(image.width * ratio))
    canvas.height = Math.max(1, Math.round(image.height * ratio))
    const ctx = canvas.getContext("2d")
    if (!ctx) throw Error("Image processing unavailable.")
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const url = canvas.toDataURL("image/webp", 0.78)
    if (url.length > 240000) throw Error("Choose a smaller photo.")
    return url
  } finally {
    image.close()
  }
}
function ParticipantProfiles({ title, joined }: { title: string; joined: boolean }) {
  const roster = useRecords<{tag: string}>(joined ? "arenaRosters/" + title + "/players" : "")
  if (!joined) return <p>Join this tournament to view participant profiles.</p>
  if (roster.loading || roster.error) return <p role="status">{roster.error || "Loading participants…"}</p>
  return <ul className="grid gap-3">{Object.entries(roster.records)
    .sort(([,a], [,b]) => a.tag.localeCompare(b.tag))
    .map(([uid, player]) => <li key={uid}>
      <Link className="tournament-link" to={"/dashboard/players/" + encodeURIComponent(uid)}>
        {player.tag} <span aria-hidden="true">↗</span>
      </Link>
    </li>)}</ul>
}

function PageContent({ id, s }: { id: string; s: Series }) {
  const uid = useSession()!.uid,
    isOwner = uid === s.owner && s.source !== "sample"
  const { records: opponents } = useOpponents()
  const [tab, setTab] = useState("Activity")
  const [editing, edit] = useState(false)
  const action = useAction()
  const posts = useRecords<Post>("arenaSeries/" + id + "/posts"),
    editions = useRecords<Edition>("arenaSeries/" + id + "/editions")
  const [params] = useSearchParams()
  const joined = !!opponents[uid]?.activity?.some(e => e.title === s.title)
  const creatorFollow = useDocument<{active: boolean}>(!isOwner && s.source !== "sample"
    ? "arenaFollowers/" + uid + "/creators/" + s.owner : "")
  const creatorPath = isOwner ? "/dashboard/profile" : opponents[s.owner] || creatorFollow.value?.active
    ? "/dashboard/players/" + encodeURIComponent(s.owner) : href(id) + "?view=creator"
  if (params.get("view") === "participants") return (
    <section className="db-panel">
      <Link className="tournament-link" to={href(id)}>← {s.title}</Link>
      <h1>Participant profiles</h1>
      <ParticipantProfiles title={s.title} joined={joined}/>
    </section>
  )
  if (params.get("view") === "creator") return (
    <article className="arena-player tournament-profile">
      <div className="player-cover" aria-hidden="true"><img src="/monarch-crest.png" alt=""/></div>
      <header className="player-identity">
        <div className="player-actions"><span className="player-monogram">{Array.from(s.creator).slice(0, 2).join("").toUpperCase()}</span></div>
        <h1>{s.creator}</h1><p className="player-role">Tournament organizer</p>
      </header>
      <section className="player-content"><h2>Hosting</h2><Link className="tournament-link" to={href(id)}>{s.title}</Link></section>
    </article>
  )
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    void action.run(async () => {
      const changes: Record<string, string> = {
        bio: String(data.get("bio")).trim(),
      }
      for (const k of ["avatar", "cover"]) {
        const f = data.get(k)
        if (f instanceof File && f.size)
          changes[k] = await photo(f, k === "avatar" ? 200 : 1080)
      }
      await updateDoc(documentAt("arenaSeries/" + id), changes)
      edit(false)
    })
  }
  return (
    <>
      <Link className="db-action" to="/dashboard/community">
        ← Tournament pages
      </Link>
      <article className="arena-player tournament-profile">
        <header className="player-mast">
          <div className="player-cover">{s.cover ? <img className="event-cover-photo" src={s.cover} alt=""/> : <img src="/monarch-crest.png" alt=""/>}</div>
          <div className="player-identity">
            <div className="player-actions">
              <span className="player-monogram">{s.avatar ? <img src={s.avatar} alt=""/> : <Crown/>}</span>
              <Follow kind="series" id={id}/>
              {isOwner && <button onClick={() => {setTab("About"); edit(!editing)}}>{editing ? "Cancel editing" : "Edit tournament"}</button>}
            </div>
            <h1>{s.title}</h1><span className="player-role">{s.game}</span>
            <p>Hosted by <Link className="tournament-link" to={creatorPath}>{s.creator}</Link></p>
            <div className="flex flex-wrap gap-3 my-3">
              <Link className="db-action" to={creatorPath}>View creator profile</Link>
              <Link className="db-action" to={href(id) + "?view=participants"}>View participants</Link>
            </div>
            {s.prizeFormat && <p>Prize format: {s.prizeFormat}</p>}
            {!isOwner && opponents[s.owner] && <Follow kind="creators" id={s.owner}/>}
            <Connections kind="series" id={id}/>
          </div>
        </header>
        <nav className="player-views" aria-label="Tournament sections">{["Activity", "Games", "About"].map(item =>
          <button type="button" key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</nav>
        {tab === "About" && <section className="player-content">
        <h2>About the tournament</h2>
        {editing ? (
          <form className="db-form" onSubmit={save}>
            <label>
              Description
              <textarea name="bio" defaultValue={s.bio} maxLength={2000} />
            </label>
            {["avatar", "cover"].map((k) => (
              <label key={k}>
                {k === "avatar" ? "Profile photo" : "Cover photo"}
                <input
                  name={k}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                />
              </label>
            ))}
            <button disabled={action.busy}>Save changes</button>
          </form>
        ) : (
          <p>{s.bio || "The creator has not added a description yet."}</p>
        )}
      </section>}
      {tab === "Games" && <section className="player-content">
        <h2>Hosted games {editions.loading || editions.error ? "" : "· " + (1 + Object.keys(editions.records).length)}</h2>
        <ul>
          {[
            { name: "First edition", date: s.firstDate },
            ...Object.values(editions.records),
          ]
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((v, i) => (
              <li key={i}>
                <b>{v.name}</b> · {displayDate(v.date)}
              </li>
            ))}
        </ul>
        {isOwner && (
          <details>
            <summary>Schedule another edition</summary>
            <form
              className="db-form"
              onSubmit={(e) => {
                e.preventDefault()
                const form = e.currentTarget,
                  d = new FormData(form)
                void action.run(async () => {
                  const name = String(d.get("name")).trim()
                  if (!name) throw Error("Enter an edition name.")
                  await addDoc(
                    collectionAt("arenaSeries/" + id + "/editions"),
                    {
                      name,
                      date: new Date(String(d.get("date"))).toISOString(),
                    }
                  )
                  form.reset()
                })
              }}
            >
              <label>
                Edition name
                <input name="name" required maxLength={80} />
              </label>
              <label>
                Start date and time (local)
                <input type="datetime-local" name="date" required />
              </label>
              <button disabled={action.busy}>Schedule edition</button>
            </form>
          </details>
        )}
        <h2>Participants</h2>
        <ParticipantProfiles title={s.title} joined={joined}/>
      </section>}
      {tab === "Activity" && <section className="player-content">
        <h2>Creator posts</h2>
        {isOwner && (
          <form
            className="db-form"
            onSubmit={(e) => {
              e.preventDefault()
              const form = e.currentTarget,
                body = String(new FormData(form).get("body")).trim()
              void action.run(async () => {
                if (!body) throw Error("Write a post first.")
                await addDoc(collectionAt("arenaSeries/" + id + "/posts"), {
                  body,
                  time: Date.now(),
                })
                form.reset()
              })
            }}
          >
            <label>
              Tournament update
              <textarea name="body" maxLength={4000} required />
            </label>
            <button disabled={action.busy}>Publish post</button>
          </form>
        )}
        {Object.entries(posts.records)
          .sort(([, a], [, b]) => b.time - a.time)
          .map(([k, v]) => (
            <article className="community-post" key={k}>
              <Link className="tournament-link" to={creatorPath}>{s.creator}</Link> ·{" "}
              <small>{new Date(v.time).toLocaleString()}</small>
              <p>{v.body}</p>
              <Vote series={id} post={k} />
              {isOwner && (
                <details>
                  <summary>Edit post</summary>
                  <form
                    className="db-form"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const body = String(
                        new FormData(e.currentTarget).get("body")
                      ).trim()
                      void action.run(async () => {
                        if (!body) throw Error("Write a post first.")
                        await updateDoc(
                          documentAt("arenaSeries/" + id + "/posts" + "/" + k),
                          { body }
                        )
                      })
                    }}
                  >
                    <label>
                      Post text
                      <textarea
                        name="body"
                        defaultValue={v.body}
                        maxLength={4000}
                        required
                      />
                    </label>
                    <button disabled={action.busy}>Save post</button>
                  </form>
                </details>
              )}
            </article>
          ))}
        {!Object.keys(posts.records).length && (
          <p>{posts.loading ? "Loading posts…" : "No updates yet."}</p>
        )}
      </section>}
      </article>
      {(action.error || posts.error || editions.error) && (
        <p role="alert">{action.error || posts.error || editions.error}</p>
      )}
    </>
  )
}
function AdminEvent({ id }: { id: string }) {
  const user = useSession()!
  const [admin, setAdmin] = useState<boolean | null>(null)
  useEffect(() => {
    let active = true
    user.getIdTokenResult().then(
      (token) => {
        if (active) setAdmin(token.claims.superAdmin === true)
      },
      () => {
        if (active) setAdmin(false)
      }
    )
    return () => {
      active = false
    }
  }, [user])
  const featured = useDocument<{ events: TournamentRef[] }>(
    "arenaPublic/featured"
  )
  const workspace = useDocument<{ tournaments: TournamentRef[] }>(
    admin ? "arenaAdmin/workspace" : ""
  )
  const t =
    workspace.value?.tournaments.find((t) => seriesFor(t) === id) ??
    featured.value?.events.find((t) => seriesFor(t) === id)
  if (!t)
    return (
      <p>
        {admin === null || featured.loading || workspace.loading
          ? "Loading tournament…"
          : "Tournament unavailable."}
      </p>
    )
  const profile: Series = {
    title: t.name,
    game: t.game,
    prizeFormat: "prizeFormat" in t && typeof t.prizeFormat === "string" ? t.prizeFormat : undefined,
    bio: t.prize + " prize pool.",
    avatar: "/monarch-crest.png",
    cover: "",
    source: "sample",
    owner: "sample-arena",
    creator: t.host || "MonarchArena",
    firstDate: t.date || "Schedule to be announced",
  }
  return <PageContent key={id} id={id} s={profile} />
}
export function TournamentPage({
  hosted,
  creator,
}: {
  hosted: Hosted[]
  creator: string
}) {
  const uid = useSession()!.uid
  const { seriesId = "" } = useParams(),
    safe = /^[\w-]{1,220}$/.test(seriesId)
  const archive = [
    { title: "Royal Invitational", game: "FC 26", date: "Dec 14 · 16:00 WAT" },
    { title: "Rapid Open", game: "Chess", date: "Dec 12 · 17:00 WAT" },
  ].find((t) => sampleId(t.title) === seriesId)
  const sample = Object.hasOwn(samples, seriesId)
    ? samples[seriesId]
    : archive
      ? {
          ...samples[sampleId("Crown Cup")],
          title: archive.title,
          game: archive.game,
          firstDate: archive.date,
          bio: "Completed " + archive.game + " tournament.",
          cover: "",
        }
      : null
  const draft = hosted.find((h) => hostedId(uid, h.id) === seriesId)
  const adminEvent = seriesId.startsWith("admin-")
  const { value, loading, error } = useDocument<Series>(
    safe && !sample && !adminEvent ? "arenaSeries/" + seriesId : ""
  )
  if (adminEvent && safe) return <AdminEvent id={seriesId} />
  if (!loading && !value && draft)
    return (
      <section className="db-panel">
        <small>Creator preview</small>
        <h1>{draft.title}</h1>
        <p>
          {draft.game} · Hosted by <GamerTag tag={creator} uid={uid}/>
        </p>
        <p>{draft.rules}</p>
        {draft.prizeFormat && <p>Prize format: {draft.prizeFormat}</p>}
        <p>{displayDate(draft.date)}</p>
        <Link to="/dashboard/host">Manage tournament</Link>
      </section>
    )
  const s = sample || value
  if (!s || !safe)
    return (
      <>
        <h1>{loading ? "Loading tournament…" : "Tournament unavailable"}</h1>
        <p>{error}</p>
        <Link to="/dashboard/community">Browse tournament pages</Link>
      </>
    )
  return <PageContent key={seriesId} id={seriesId} s={s} />
}
