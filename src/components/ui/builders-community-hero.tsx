import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { animate, motion, useReducedMotion } from "framer-motion"
import { ArrowUp, CircleCheck } from "lucide-react"

export type OrbitRing = "outer" | "inner"
interface OrbitBase {
  ring: OrbitRing
  angle: number
}
export interface OrbitAvatarItem extends OrbitBase {
  kind: "avatar"
  src: string
  alt?: string
  color: string
  size?: number
}
export interface OrbitPillItem extends OrbitBase {
  kind: "pill"
  icon: ReactNode
  label: string
}
export interface OrbitCardItem extends OrbitBase {
  kind: "card"
  emoji: string
  badge?: string | number
}
export interface OrbitStatusItem extends OrbitBase {
  kind: "status"
  label: string
}
export interface OrbitCheckItem extends OrbitBase {
  kind: "check"
}
export type OrbitItem =
  | OrbitAvatarItem
  | OrbitPillItem
  | OrbitCardItem
  | OrbitStatusItem
  | OrbitCheckItem
export interface OrbitStat {
  value: string
  label: string
}
export interface OrbitTag {
  icon: ReactNode
  label: string
  href?: string
  onClick?: () => void
}
export interface CommunityOrbitProps {
  items: OrbitItem[]
  stats: OrbitStat[]
  headline: ReactNode
  tags?: OrbitTag[]
  minScale?: number
  className?: string
}

const STAGE_W = 1200
const STAGE_H = 490
const CENTER = { x: 600, y: 620 }
const RADIUS = { outer: 492, inner: 404 }

function positionOnRing(ring: OrbitRing, angle: number) {
  const rad = (angle * Math.PI) / 180
  return {
    left: CENTER.x + RADIUS[ring] * Math.cos(rad),
    top: CENTER.y - RADIUS[ring] * Math.sin(rad),
  }
}

function arcPath(r: number) {
  const dy = CENTER.y - STAGE_H
  const dx = Math.sqrt(r * r - dy * dy)
  return `M ${CENTER.x - dx} ${STAGE_H} A ${r} ${r} 0 0 1 ${CENTER.x + dx} ${STAGE_H}`
}

const tile =
  "flex items-center justify-center gap-2 whitespace-nowrap border border-arena-teal/20 bg-arena-cream text-arena-teal shadow-sm"
function renderItem(item: OrbitItem) {
  switch (item.kind) {
    case "avatar":
      return (
        <div
          className={tile + " overflow-hidden rounded-full p-[3px]"}
          style={{ width: item.size ?? 72, height: item.size ?? 72 }}
        >
          <img
            src={item.src}
            alt={item.alt ?? ""}
            draggable={false}
            className="size-full rounded-full object-cover"
            style={{ backgroundColor: item.color }}
          />
        </div>
      )
    case "pill":
      return (
        <div
          className={tile + " min-h-7 rounded-full px-3 text-sm font-medium"}
        >
          {item.icon}
          {item.label}
        </div>
      )
    case "card":
      return (
        <div className={tile + " relative size-[52px] rounded-xl text-2xl"}>
          {item.emoji}
          {item.badge !== undefined && (
            <span
              className={
                tile + " absolute -right-2 -bottom-1 rounded px-1 text-xs"
              }
            >
              <ArrowUp size={10} />
              {item.badge}
            </span>
          )}
        </div>
      )
    case "status":
      return (
        <div className="flex h-[30px] items-center gap-2 rounded-full border border-arena-burgundy bg-arena-burgundy px-3 text-sm whitespace-nowrap text-arena-cream">
          <CircleCheck size={15} />
          {item.label}
        </div>
      )
    case "check":
      return (
        <div className="grid size-[50px] place-items-center rounded-full bg-arena-burgundy text-arena-cream">
          <CircleCheck size={18} />
        </div>
      )
  }
}

function CountUp({ value, delay }: { value: string; delay: number }) {
  const match = value.match(/^([^\d]*)([\d.,]+)(.*)$/)
  const target = match ? Number(match[2].replaceAll(",", "")) : NaN
  const decimals = match?.[2].split(".")[1]?.length ?? 0
  const [n, setN] = useState(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced || !Number.isFinite(target)) return
    const controls = animate(0, target, {
      delay,
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setN,
    })
    return () => controls.stop()
  }, [target, delay, reduced])
  if (!match || reduced || !Number.isFinite(target) || n === target)
    return value
  return (
    <>
      {match[1]}
      {n.toFixed(decimals)}
      {match[3]}
    </>
  )
}

export default function CommunityOrbit({
  items,
  stats,
  headline,
  tags = [],
  minScale = 0.6,
  className = "",
}: CommunityOrbitProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const reduced = useReducedMotion()
  const reveal = reduced ? false : { opacity: 0, y: 14, filter: "blur(4px)" }
  const visible = { opacity: 1, y: 0, filter: "blur(0px)" }
  useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const measure = () =>
      setScale(Math.min(1, Math.max(minScale, frame.clientWidth / STAGE_W)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [minScale])

  return (
    <section
      className={`w-full bg-arena-peach px-4 pb-14 text-arena-teal ${className}`}
    >
      <div
        ref={frameRef}
        className="relative mx-auto w-full max-w-[1200px] overflow-hidden"
        style={{ height: STAGE_H * scale }}
      >
        <div
          className="absolute top-0 left-1/2 origin-top"
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        >
          <svg
            aria-hidden
            className="absolute inset-0"
            width={STAGE_W}
            height={STAGE_H}
            fill="none"
            style={{
              maskImage: "linear-gradient(to bottom, black 62%, transparent)",
            }}
          >
            {(["outer", "inner"] as const).map((ring, i) => (
              <motion.path
                key={ring}
                d={arcPath(RADIUS[ring])}
                className="stroke-arena-teal/25"
                strokeWidth={2 + i}
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4, delay: i * 0.1 }}
              />
            ))}
          </svg>
          {items.map((item, i) => (
            <motion.div
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={positionOnRing(item.ring, item.angle)}
              initial={reduced ? false : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.07 }}
            >
              <motion.div
                animate={reduced ? undefined : { y: [0, -4, 0] }}
                transition={{
                  duration: 4 + (i % 4) * 0.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: (i * 0.4) % 2,
                }}
                whileHover={reduced ? undefined : { scale: 1.06 }}
              >
                {renderItem(item)}
              </motion.div>
            </motion.div>
          ))}
          <div className="absolute top-[393px] left-1/2 grid -translate-x-1/2 auto-cols-fr grid-flow-col gap-7 text-center">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={reveal}
                animate={visible}
                transition={{ delay: 0.9 + i * 0.12 }}
              >
                <div className="text-5xl leading-none font-medium tracking-tight tabular-nums">
                  <span aria-hidden>
                    <CountUp value={stat.value} delay={0.9 + i * 0.12} />
                  </span>
                  <span className="sr-only">{stat.value}</span>
                </div>
                <div className="mt-3 text-sm whitespace-nowrap">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <motion.h1
        initial={reveal}
        animate={visible}
        transition={{ delay: 0.7 }}
        className="mx-auto max-w-2xl text-center text-4xl leading-tight font-semibold tracking-tight sm:text-5xl"
      >
        {headline}
      </motion.h1>
      {tags.length > 0 && (
        <div className="mx-auto mt-8 flex flex-wrap justify-center gap-3">
          {tags.map((tag, i) => {
            const props = {
              className:
                tile +
                " rounded-full py-2 pr-4 pl-2 text-sm font-medium focus-visible:outline-2",
              initial: reveal,
              animate: visible,
              transition: { delay: 0.9 + i * 0.08 },
              whileHover: reduced ? undefined : { y: -2 },
              onClick: tag.onClick,
            }
            const content = (
              <>
                <span className="grid size-7 place-items-center rounded-full bg-arena-burgundy text-arena-cream [&>svg]:size-4">
                  {tag.icon}
                </span>
                {tag.label}
              </>
            )
            return tag.href ? (
              <motion.a key={tag.label} href={tag.href} {...props}>
                {content}
              </motion.a>
            ) : (
              <motion.button key={tag.label} type="button" {...props}>
                {content}
              </motion.button>
            )
          })}
        </div>
      )}
    </section>
  )
}

export { CommunityOrbit as Component }

