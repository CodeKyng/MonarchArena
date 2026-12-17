import { Link } from "react-router"
import { ArrowUpRight, ChevronDown, ClipboardList, ListChecks, Share2, Crown, Gamepad2, Goal, Swords } from "lucide-react"
import { useState } from "react"
import CommunityOrbitDemo from "./demo"
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@/components/ui/navigation-menu"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const games = [
  { id: "chess", name: "Chess", icon: Crown, formats: "Round robin / Knockout", title: "Who advances when players tie?", detail: "Set the clock and the tiebreak order before the first move. In this example, the top two players in each group qualify. A drawn knockout game goes to the playoff you chose.", example: "16 players → 4 groups → 8 quarterfinalists" },
  { id: "codm", name: "CODM", icon: Gamepad2, formats: "Multiplayer / Battle Royale", title: "Host the match from outside the lobby.", detail: "Players compete in Call of Duty: Mobile. As moderator, you confirm map scores for 1v1 and team matches. In Battle Royale, you rank squads by placement and eliminations.", example: "24 squads in 2 lobbies → Top 6 from each lobby → 12 squads in the final" },
  { id: "soccer", name: "Dream League", icon: Goal, formats: "League / Knockout", title: "Take clubs from groups to the cup final.", detail: "Award three points for a win and one for a draw. Choose how to break ties in the table, then decide whether knockout opponents meet once or play two legs.", example: "8 clubs in 2 groups → Top 2 from each group → 4 clubs in the semifinals" },
]

export default function LandingPage() {
  const [selectedGame, setSelectedGame] = useState("chess")
  return (
    <div className="arena-landing min-h-svh bg-arena-teal text-arena-cream">
      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-10">
        <a href="/" className="flex items-center gap-2 font-bold tracking-tight"><Crown className="size-8 rounded-lg bg-arena-peach p-1.5 text-arena-burgundy" />MonarchArena</a>
        <NavigationMenu aria-label="Tournament formats" viewport={false} className="z-20 text-foreground">
          <NavigationMenuList><NavigationMenuItem>
            <NavigationMenuTrigger>Explore games</NavigationMenuTrigger>
            <NavigationMenuContent className="right-0 left-auto! w-[min(18rem,85vw)]!">
              <ul>{games.map(({ id, name, formats, icon: Icon }) => (
                <li key={id}><NavigationMenuLink href="#formats" onClick={() => setSelectedGame(id)} className="grid grid-cols-[auto_1fr] gap-x-3 p-3">
                  <Icon aria-hidden className="row-span-2 self-center" />
                  <strong>{name}</strong><span className="text-xs text-muted-foreground">{formats}</span>
                </NavigationMenuLink></li>
              ))}</ul>
            </NavigationMenuContent>
          </NavigationMenuItem></NavigationMenuList>
        </NavigationMenu>
        <div className="flex items-center gap-4 text-sm font-semibold"><Link to="/login">Log in</Link><Link to="/signup" className="rounded-full bg-arena-peach px-4 py-2 text-arena-teal">Sign up</Link></div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        <CommunityOrbitDemo tags={games.map(({ id, name, icon: Icon }) => ({ label: name, icon: <Icon />, href: "#formats", onClick: () => setSelectedGame(id) }))} />
        <section id="formats" className="scroll-mt-5 pt-12 sm:pt-16">
          <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-5xl">Find your format<span className="text-arena-peach">.</span></h2>
          <Tabs value={selectedGame} onValueChange={setSelectedGame}>
            <TabsList className="mb-4 h-auto max-w-full flex-wrap gap-1 rounded-full bg-arena-cream p-1 text-arena-teal">
              {games.map(({ id, name, icon: Icon }) => <TabsTrigger key={id} value={id} className="rounded-full px-3 py-2 text-arena-teal data-active:bg-arena-burgundy data-active:text-arena-cream dark:data-active:bg-arena-burgundy dark:data-active:text-arena-cream"><Icon aria-hidden />{name}</TabsTrigger>)}
            </TabsList>
            {games.map(({ id, formats, title, detail, example, icon: Icon }) => (
              <TabsContent key={id} value={id}>
                <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
                  <Card className="min-w-0 justify-between gap-8 rounded-3xl border-0 p-7 bg-arena-peach text-arena-teal sm:p-9">
                    <div className="flex items-center justify-between"><span className="font-mono text-xs uppercase tracking-wider">{formats}</span><Icon aria-hidden size={26} /></div>
                    <div><h3 className="text-3xl font-bold tracking-tight">{title}</h3><p className="mt-3 max-w-xl leading-relaxed">{detail}</p></div>
                  </Card>
                  <Card className="justify-between gap-6 rounded-3xl border-white/10 bg-arena-burgundy p-7 text-arena-cream sm:p-9">
                    <div className="flex items-center gap-2 text-sm text-arena-peach"><Swords size={16} /> Example tournament</div>
                    <ol className="space-y-2">{example.split(" → ").map((stage, index) => <li key={stage} className="flex items-center gap-3 text-lg font-medium"><span aria-hidden className="w-4 text-arena-peach">{index > 0 ? "↳" : "•"}</span>{stage}</li>)}</ol>
                  </Card>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </section>
        <section id="hosting" aria-labelledby="hosting-title" className="mt-16 rounded-[2rem] bg-arena-cream p-7 text-arena-teal sm:p-12">
          <h2 id="hosting-title" className="text-3xl font-bold tracking-tight sm:text-5xl">Your first tournament as host</h2>
          <ol className="mt-9 grid gap-8 md:grid-cols-3">
            {[
              { icon: ClipboardList, title: "Set the rules", detail: "Pick a game, set the entry limit, and decide what earns a win. Write down the tiebreak before anyone signs up." },
              { icon: Share2, title: "Brief your players", detail: "Share the start time, time zone, and match instructions. For team events, give captains a deadline to confirm their rosters." },
              { icon: ListChecks, title: "Confirm the next round", detail: "Review the scores with both sides. Settle any disputed result before announcing who advances and where they play next." },
            ].map(({ icon: Icon, title, detail }) => (
              <li key={title} className="border-t border-arena-teal/25 pt-5">
                <Icon aria-hidden className="mb-5 size-6 text-arena-burgundy" />
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-2 max-w-prose leading-relaxed">{detail}</p>
              </li>
            ))}
          </ol>
        </section>
        <section id="player-questions" aria-labelledby="questions-title" className="mt-16 grid gap-7 md:grid-cols-[1fr_1.5fr]">
          <h2 id="questions-title" className="text-3xl font-bold tracking-tight sm:text-5xl">Before you play</h2>
          <div className="divide-y divide-arena-peach/25 border-y border-arena-peach/25">
            {[
              ["Do I enter on my own or with a team?", "Chess, Dream League Soccer, and CODM 1v1 are individual events. For CODM team matches, check the roster size with your captain. Battle Royale events can be solo, duo, or squad."],
              ["Who creates the CODM room?", "Check the room assignment from the host. The designated player or captain creates the room in CODM and shares the details with the competitors. The host moderates from outside the game."],
              ["What if we disagree about the score?", "Send the host the match result and any screenshots before the next round. For a Dream League shootout, include the match score and the penalty score separately."],
            ].map(([question, answer]) => (
              <details key={question} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 rounded py-4 font-semibold focus-visible:outline-2">
                  {question}<ChevronDown aria-hidden className="size-5 shrink-0 text-arena-peach group-open:rotate-180" />
                </summary>
                <p className="max-w-prose pb-5 leading-relaxed text-arena-cream/90">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-7xl justify-between border-t border-white/10 px-6 py-6 text-sm text-arena-peach"><span>MonarchArena</span><a href="#" className="flex items-center gap-1">Back to top <ArrowUpRight size={15} /></a></footer>
    </div>
  )
}





