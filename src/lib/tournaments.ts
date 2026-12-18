export const events = [
  {
    game: "FC 26",
    title: "Crown Cup",
    prize: "₦50,000",
    fee: 0,
    filled: 20,
    max: 32,
    time: "Today · 18:00",
    image:
      "https://store-images.s-microsoft.com/image/apps.39200.14145291960194275.263e78bd-2ea0-43c6-8a5b-5578131f4b02.ba171ef6-2bab-4956-b9d7-e67e253520d1",
  },
  {
    game: "Call of Duty",
    title: "Royal Skirmish",
    prize: "₦75,000",
    fee: 1500,
    filled: 24,
    max: 32,
    time: "Fri · 20:00",
    image:
      "https://images.wallpapersden.com/image/download/call-of-duty-mobile-game_a2pmZ2aUmZqaraWkpJRnaWtlrW5lZQ.jpg",
  },
  {
    game: "PUBG Mobile",
    title: "Last Squad Standing",
    prize: "100 USDT",
    fee: 1000,
    filled: 16,
    max: 24,
    time: "Sat · 16:00",
    web3: true,
    image:
      "https://cdn.neowin.com/news/images/uploaded/2020/08/1598292310_pubgmoile.jpg",
  },
  {
    game: "Free Fire",
    title: "Ember Clash",
    prize: "₦30,000",
    fee: 0,
    filled: 30,
    max: 48,
    time: "Sat · 18:00",
    image:
      "https://staticg.sportskeeda.com/editor/2023/03/77790-16779898880901-1920.jpg",
  },
  {
    game: "Fortnite",
    title: "Victory Circuit",
    prize: "₦60,000",
    fee: 1000,
    filled: 34,
    max: 50,
    time: "Sun · 15:00",
    image: "https://wallpaper.dog/large/992576.jpg",
  },
  {
    game: "Chess",
    title: "King’s Gambit",
    prize: "₦20,000",
    fee: 0,
    filled: 12,
    max: 16,
    time: "Sun · 17:00",
    image:
      "https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=720&q=85",
  },
]
export const sampleId = (title: string) =>
  "sample-" +
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "")
