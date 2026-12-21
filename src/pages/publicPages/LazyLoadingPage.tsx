import { motion } from "framer-motion"

/**
 * Full-screen Suspense fallback used while lazy routes load.
 * Inspired by 21st.dev preloaders: centered mark, soft pulse, shimmer text.
 */
export default function LazyLoadingPage() {
  return (
    <div
      className="lazy-page"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="lazy-glow" aria-hidden />

      <motion.div
        className="lazy-crest"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <img src="/monarch-crest.png" alt="" width={88} height={88} />
        <span className="lazy-ring" aria-hidden />
      </motion.div>

      <motion.p
        className="lazy-brand"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.4 }}
      >
        Monarch<span>Arena</span>
      </motion.p>

      <motion.p
        className="lazy-label"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.28, duration: 0.5 }}
      >
        <span className="lazy-shimmer">Preparing the arena…</span>
      </motion.p>

      <div className="lazy-dots" aria-hidden>
        <span />
        <span />
        <span />
      </div>

      <style>{`
        .lazy-page {
          min-height: 100dvh;
          display: grid;
          place-content: center;
          justify-items: center;
          gap: 1.1rem;
          background: #09080e;
          color: #f7f5fb;
          font-family: "Geist Variable", system-ui, sans-serif;
          position: relative;
          overflow: hidden;
        }
        .lazy-glow {
          position: absolute;
          width: min(70vw, 420px);
          aspect-ratio: 1;
          border-radius: 50%;
          background: radial-gradient(circle, #7c3aed33, transparent 68%);
          pointer-events: none;
        }
        .lazy-crest {
          position: relative;
          display: grid;
          place-items: center;
        }
        .lazy-crest img {
          width: 88px;
          height: 88px;
          object-fit: contain;
          filter: drop-shadow(0 0 24px #7c3aed66);
          z-index: 1;
        }
        .lazy-ring {
          position: absolute;
          inset: -14px;
          border-radius: 50%;
          border: 1.5px solid #facc1544;
          animation: lazy-pulse 1.8s ease-in-out infinite;
        }
        .lazy-brand {
          font-size: 1.35rem;
          font-weight: 850;
          letter-spacing: -0.06em;
        }
        .lazy-brand span {
          color: #facc15;
          margin-left: -0.15em;
        }
        .lazy-label {
          font-size: 0.9rem;
          color: #c0b9cb;
        }
        .lazy-shimmer {
          background: linear-gradient(
            105deg,
            #c0b9cb 0%,
            #c0b9cb 35%,
            #ffe9a8 50%,
            #c0b9cb 65%,
            #c0b9cb 100%
          );
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: lazy-shimmer 2.2s linear infinite;
        }
        .lazy-dots {
          display: flex;
          gap: 0.4rem;
          margin-top: 0.25rem;
        }
        .lazy-dots span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #7c3aed;
          animation: lazy-bounce 1.2s ease-in-out infinite;
        }
        .lazy-dots span:nth-child(2) { animation-delay: 0.15s; background: #a78bfa; }
        .lazy-dots span:nth-child(3) { animation-delay: 0.3s; background: #facc15; }

        @keyframes lazy-pulse {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.08); opacity: 1; }
        }
        @keyframes lazy-shimmer {
          0% { background-position: 100% 0; }
          100% { background-position: -100% 0; }
        }
        @keyframes lazy-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.55; }
          40% { transform: translateY(-6px); opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .lazy-ring,
          .lazy-shimmer,
          .lazy-dots span {
            animation: none !important;
          }
          .lazy-shimmer {
            color: #c0b9cb;
            background: none;
            -webkit-background-clip: unset;
            background-clip: unset;
          }
        }
      `}</style>
    </div>
  )
}
