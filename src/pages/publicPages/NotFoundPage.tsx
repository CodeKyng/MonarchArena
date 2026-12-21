import { Link } from "react-router"
import { motion } from "framer-motion"
import { ArrowLeft, Crown, Trophy, Users } from "lucide-react"

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  }),
}

const links = [
  { to: "/", label: "Tournaments", icon: Trophy, hint: "Browse live & upcoming events" },
  { to: "/#leaderboard", label: "Leaderboard", icon: Crown, hint: "Season rankings" },
  { to: "/signup", label: "Join the arena", icon: Users, hint: "Create your account" },
]

/**
 * Branded 404 page — centered layout with staggered entrance,
 * inspired by 21st.dev not-found patterns (shadcn centered + spotlight).
 */
export default function NotFoundPage() {
  return (
    <main className="nf-page">
      <div className="nf-glow" aria-hidden />

      <motion.div
        className="nf-code"
        custom={0}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        aria-hidden
      >
        404
      </motion.div>

      <motion.div
        className="nf-crest"
        custom={1}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
      >
        <img src="/monarch-crest.png" alt="" width={56} height={56} />
      </motion.div>

      <motion.h1
        custom={2}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
      >
        Lost in the arena
      </motion.h1>

      <motion.p
        className="nf-desc"
        custom={3}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
      >
        This path doesn&apos;t lead anywhere. The match may have ended, the
        bracket moved, or the link was mistyped.
      </motion.p>

      <motion.div
        className="nf-actions"
        custom={4}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
      >
        <Link to="/" className="nf-home">
          <ArrowLeft size={16} />
          Return to MonarchArena
        </Link>
        <Link to="/login" className="nf-secondary">
          Log in
        </Link>
      </motion.div>

      <motion.ul
        className="nf-links"
        custom={5}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
      >
        {links.map(({ to, label, icon: Icon, hint }) => (
          <li key={to}>
            <Link to={to}>
              <Icon size={18} />
              <span>
                <strong>{label}</strong>
                <small>{hint}</small>
              </span>
            </Link>
          </li>
        ))}
      </motion.ul>

      <style>{`
        .nf-page {
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.85rem;
          padding: 2.5rem 1.25rem 3rem;
          text-align: center;
          background: #09080e;
          color: #f7f5fb;
          font-family: "Geist Variable", system-ui, sans-serif;
          position: relative;
          overflow: hidden;
        }
        .nf-glow {
          position: absolute;
          top: 18%;
          width: min(80vw, 480px);
          aspect-ratio: 1;
          border-radius: 50%;
          background: radial-gradient(circle, #7c3aed28, transparent 70%);
          pointer-events: none;
        }
        .nf-code {
          font-size: clamp(4.5rem, 14vw, 7.5rem);
          font-weight: 850;
          letter-spacing: -0.08em;
          line-height: 0.9;
          background: linear-gradient(160deg, #facc15 10%, #c4b5fd 55%, #7c3aed);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          filter: drop-shadow(0 0 40px #7c3aed44);
        }
        .nf-crest img {
          width: 56px;
          height: 56px;
          object-fit: contain;
          opacity: 0.9;
          filter: drop-shadow(0 0 16px #facc1540);
        }
        .nf-page h1 {
          font-size: clamp(1.5rem, 3.5vw, 2rem);
          font-weight: 750;
          letter-spacing: -0.04em;
          margin: 0.15rem 0 0;
        }
        .nf-desc {
          max-width: 38ch;
          color: #c0b9cb;
          line-height: 1.55;
          font-size: 0.95rem;
          margin: 0;
        }
        .nf-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem;
          justify-content: center;
          margin-top: 0.75rem;
        }
        .nf-home,
        .nf-secondary {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.7rem 1.05rem;
          border-radius: 0.55rem;
          font-size: 0.88rem;
          font-weight: 700;
          text-decoration: none;
          transition: filter 0.2s, border-color 0.2s;
        }
        .nf-home {
          background: linear-gradient(120deg, #ffe483, #facc15);
          color: #211507;
          box-shadow: 0 3px 18px #facc1519;
        }
        .nf-home:hover { filter: brightness(1.08); }
        .nf-secondary {
          border: 1px solid #76608c;
          background: #20172ccf;
          color: #fff;
        }
        .nf-secondary:hover { border-color: #a78bfa; color: #facc15; }
        .nf-links {
          list-style: none;
          margin: 1.75rem 0 0;
          padding: 0;
          width: min(100%, 360px);
          display: grid;
          gap: 0.55rem;
          text-align: left;
        }
        .nf-links a {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.85rem 1rem;
          border-radius: 12px;
          border: 1px solid #353041;
          background: linear-gradient(150deg, #211b2d, #100f17);
          color: inherit;
          text-decoration: none;
          transition: transform 0.2s, border-color 0.2s;
        }
        .nf-links a:hover {
          transform: translateY(-2px);
          border-color: #8a68aa;
        }
        .nf-links svg {
          color: #facc15;
          margin-top: 0.15rem;
          flex-shrink: 0;
        }
        .nf-links strong {
          display: block;
          font-size: 0.92rem;
          font-weight: 700;
        }
        .nf-links small {
          display: block;
          margin-top: 0.15rem;
          font-size: 0.78rem;
          color: #c0b9cb;
        }
        .nf-page :focus-visible {
          outline: 2px solid #e4c6ff;
          outline-offset: 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .nf-page * {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  )
}
