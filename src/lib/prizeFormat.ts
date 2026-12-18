export const prizePlaces: Record<string, number> = {
  "Winner takes all": 1,
  "Top 3 finishers": 3,
  "Top 5 finishers": 5,
}

export function prizeFormatError(format: string, capacity: number) {
  if (!Object.hasOwn(prizePlaces, format)) return "Choose a prize format."
  if (capacity < prizePlaces[format]) return "The player limit must cover every paid place."
}
