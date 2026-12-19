export const launchGames = ["CODM", "PUBG", "Free Fire"]
export const formats: Record<string, string[]> = {
  Multiplayer: ["1v1", "Team vs Team"],
  "Battle Royale": ["Single", "Duo", "Fill Squad"],
}
export function validSetup(game: string, mode: string, format: string) {
  return launchGames.includes(game) && Object.hasOwn(formats, mode) && formats[mode].includes(format)
}
export function launchGame(name: string) {
  if (name === "Call of Duty" || name === "Call of Duty: Mobile") return "CODM"
  if (name === "PUBG Mobile") return "PUBG"
  return launchGames.includes(name) ? name : ""
}
