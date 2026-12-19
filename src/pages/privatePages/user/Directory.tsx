import { useState } from "react"
import { Link } from "react-router"
import { database, useRecords } from "@/lib/firestore"
import { useSession } from "@/lib/session"
import { samples, type Series } from "@/lib/community"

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
  const list = Object.entries({ ...samples, ...series.records }).filter(
    ([id, s]) =>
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
          Sample pages · Connect the community database to publish and follow.
        </p>
      )}
      <div className="db-grid">
        {list.map(([id, s]) => (
          <article key={id} className="db-event">
            <div>{s.cover && <img src={s.cover} alt="" />}</div>
            <section>
              <small>{s.game}</small>
              <h3>
                <Link to={href(id)}>{s.title}</Link>
              </h3>
              <p>
                By{" "}
                <Link
                  className="tournament-link"
                  to={href(id) + "?view=creator"}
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
