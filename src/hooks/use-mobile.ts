import { useSyncExternalStore } from "react"

const mobileQuery = "(max-width: 767px)"

function subscribe(listener: () => void) {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener("change", listener)
  return () => query.removeEventListener("change", listener)
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(mobileQuery).matches, () => false)
}
