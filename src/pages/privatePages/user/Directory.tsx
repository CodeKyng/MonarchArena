import { gameImage } from "@/lib/game-image"
import { launchGame } from "@/lib/game-formats"
import { useState } from "react"
import { Link } from "react-router"
import { database, useRecords } from "@/lib/firestore"
import { useSession } from "@/lib/session"
import { type Series } from "@/lib/community"

import { pageHref as href } from "./Community"
export function Directory() {
  const user = useSession()!
  const [view, choose] = useState("All"),
    [query, search] = useState("")
  const series = useRecords<Series>("arenaSeries")
  const seriesFollows = useRecords<{ active: boolean }>(
    "arenaFollowers/" + user.uid + "/series"
  )
  const creatorFollows = useRecords<{ active: boolean }>(
    "arenaFollowers/" + user.uid + "/creators"
  )
  const list = Object.entries(series.records).filter(
    ([id, s]) => launchGame(s.game) &&
      (s.title + " " + s.game + " " + s.creator)
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (view === "All" ||
        (view === "My pages" && s.owner === user.uid) ||
        (view === "Following" &&
          (seriesFollows.records[id] || creatorFollows.records[s.owner])))
  )
  return (
    <>
      <h1>Tournament pages</h1>
      <div className="db-line">
        <input
          aria-label="Search tournament pages"
          placeholder="Tournament, game or creator"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="db-tabs">
        {["All", "Following", "My pages"].map((v) => (
          <button key={v} aria-pressed={view === v} onClick={() => choose(v)}>
            {v}
          </button>
        ))}
      </div>
      {(series.error || seriesFollows.error || creatorFollows.error) && (
        <p role="alert">
          {series.error || seriesFollows.error || creatorFollows.error}
        </p>
      )}
      {!database && (
        <p>
          Tournament data is unavailable.
        </p>
      )}
      <div className="db-grid">
        {list.map(([id, s]) => (
          <article key={id} className="db-event">
            <div><img src={s.cover || gameImage(s.game)} alt="" /></div>
            <section>
              <small>{s.game}</small>
              <h3>
                <Link to={href(id)}>{s.title}</Link>
              </h3>
              <p>
                By{" "}
                <Link
                  className="tournament-link"
                  to={"/hosts/" + encodeURIComponent(id)}
                >
                  {s.creator}
                </Link>
              </p>
            </section>
          </article>
        ))}
      </div>
      {!list.length && (
        <p>
          {series.loading
            ? "Loading pages…"
            : "No tournament pages in this view."}
        </p>
      )}
    </>
  )
}
