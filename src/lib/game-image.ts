import { gameLibrary } from "./tournaments"
import { launchGame } from "./game-formats"

export function gameImage(game: string) {
  return (
    gameLibrary.find((event) => event.game === launchGame(game))?.image ||
    "/monarch-arena.png"
  )
}
