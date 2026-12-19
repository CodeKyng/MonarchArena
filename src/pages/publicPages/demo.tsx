import { gameLibrary } from "@/lib/tournaments"
import { Gamepad2, Swords } from "lucide-react"
import CommunityOrbit, {
  type OrbitItem,
  type OrbitTag,
} from "@/components/ui/builders-community-hero"

const photo = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=180&h=180&q=85`
const items: OrbitItem[] = [
  { kind: "status", ring: "outer", angle: 132, label: "Round robin" },
  { kind: "card", ring: "outer", angle: 112.6, emoji: "🏆" },
  {
    kind: "pill",
    ring: "outer",
    angle: 90,
    icon: <Swords size={15} />,
    label: "1v1 duels",
  },
  {
    kind: "pill",
    ring: "outer",
    angle: 67.6,
    icon: <Gamepad2 size={15} />,
    label: "Battle Royale",
  },
  {
    kind: "avatar",
    ring: "outer",
    angle: 50.9,
    src: photo("photo-1511512578047-dfb367046420"),
    alt: "Gaming setup",
    color: "var(--color-arena-burgundy)",
  },
  {
    kind: "pill",
    ring: "outer",
    angle: 35.2,
    icon: <Gamepad2 size={15} />,
    label: "Multiplayer",
  },
  {
    kind: "avatar",
    ring: "inner",
    angle: 137.2,
    src: gameLibrary[1].image,
    alt: "PUBG tournament",
    color: "var(--color-arena-peach)",
  },
  { kind: "pill", ring: "inner", angle: 116.6, icon: <Swords size={15} />, label: "Knockout" },
  {
    kind: "avatar",
    ring: "inner",
    angle: 90,
    src: gameLibrary[2].image,
    alt: "Free Fire tournament",
    color: "var(--color-arena-teal)",
    size: 52,
  },
  { kind: "card", ring: "inner", angle: 63.3, emoji: "🎮" },
  { kind: "check", ring: "inner", angle: 41.8 },
]
const stats = [
  { value: "16", label: "Players" },
  { value: "4", label: "Groups" },
  { value: "8", label: "Qualifiers" },
]

export default function CommunityOrbitDemo({ tags }: { tags: OrbitTag[] }) {
  return (
    <CommunityOrbit
      items={items}
      stats={stats}
      tags={tags}
      className="rounded-[2rem]"
      headline={
        <>
          Host a tournament for your community
          <span className="mt-3 block text-base font-normal tracking-normal">
            A 16-player field. Four groups. Two qualifiers from each. Choose a game below to see how its tournament works.
          </span>
        </>
      }
    />
  )
}


