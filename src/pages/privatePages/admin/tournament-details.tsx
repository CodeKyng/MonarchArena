import { GamerTag } from "@/components/GamerTag"
import { Badge, type Ask } from "./ui"
import type { Tournament } from "./model"
export function showTournament(t: Tournament, ask: Ask) {
  ask({
    title: t.name,
    body: (
      <>
        <Badge v={t.status} />
        <p>
          {t.game} · Hosted by <GamerTag tag={t.host} />
        </p>
        <p>
          {t.players}/{t.max} players · {t.prize} prize pool
        </p>
        {t.prizeFormat && <p>Prize format: {t.prizeFormat}</p>}
        <p>{t.date}</p>
      </>
    ),
  })
}
