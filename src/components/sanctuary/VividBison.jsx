import { motion } from 'framer-motion';

// A fully visible bison: breathing, blinking, ear wiggles, chewing, happy jump.
export default function VividBison({ mood = 'idle', reducedMotion = false }) {
  const animate = reducedMotion
    ? {}
    : mood === 'eating'
      ? { y: [0, -5, 0, -5, 0], scaleY: [1, 0.96, 1.03, 0.97, 1], transition: { duration: 0.6, repeat: 2, ease: 'easeInOut' } }
      : mood === 'playing'
        ? { y: [0, -36, 0, -18, 0], rotate: [0, -5, 5, 0], transition: { duration: 1.4, ease: 'easeOut' } }
        : mood === 'happy'
          ? { scale: [1, 1.08, 1], transition: { duration: 0.6, ease: 'easeOut' } }
          : { y: [0, -4, 0], transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } };

  return (
    <motion.div animate={animate} className="relative" style={{ width: 208, height: 156 }}>
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-2 w-40 h-16 rounded-full blur-2xl"
        style={{ background: 'var(--toy-spring)', opacity: 0.28 }}
        aria-hidden="true"
      />
      <svg viewBox="0 0 220 160" width="208" height="156" role="img" aria-label="Bison, your companion">
        <defs>
          <linearGradient id="vividFur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9A5F3C" />
            <stop offset="55%" stopColor="#5B3220" />
            <stop offset="100%" stopColor="#33190E" />
          </linearGradient>
          <linearGradient id="vividHead" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7A4830" />
            <stop offset="100%" stopColor="#3D2113" />
          </linearGradient>
        </defs>

        {/* legs */}
        <rect x="84" y="110" width="14" height="32" rx="7" fill="#2B160C" stroke="#0A0610" strokeWidth="3" />
        <rect x="104" y="112" width="13" height="30" rx="6.5" fill="#33190E" stroke="#0A0610" strokeWidth="3" />
        <rect x="140" y="112" width="13" height="30" rx="6.5" fill="#33190E" stroke="#0A0610" strokeWidth="3" />
        <rect x="158" y="110" width="14" height="32" rx="7" fill="#2B160C" stroke="#0A0610" strokeWidth="3" />

        {/* tail */}
        <motion.path
          d="M180 88 q20 6 13 30"
          stroke="#3A2013"
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
          animate={reducedMotion ? {} : { rotate: [0, 8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '180px 88px' }}
        />

        {/* body + hump */}
        <ellipse cx="120" cy="92" rx="64" ry="37" fill="url(#vividFur)" stroke="#0A0610" strokeWidth="4" />
        <path d="M72 68 q28 -30 62 -14 q-22 1 -36 16 z" fill="#9A5F3C" stroke="#0A0610" strokeWidth="3" strokeLinejoin="round" />

        {/* head group — ears wiggle, eye blinks, snout chews */}
        <g>
          <motion.g
            animate={reducedMotion ? {} : { rotate: [0, -10, 0, 8, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '40px 60px' }}
          >
            <ellipse cx="36" cy="60" rx="11" ry="7" fill="#7A4830" stroke="#0A0610" strokeWidth="3" transform="rotate(-22 36 60)" />
          </motion.g>
          <motion.g
            animate={reducedMotion ? {} : { rotate: [0, 8, 0, -10, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '90px 60px' }}
          >
            <ellipse cx="92" cy="60" rx="11" ry="7" fill="#7A4830" stroke="#0A0610" strokeWidth="3" transform="rotate(22 92 60)" />
          </motion.g>

          {/* horns */}
          <path d="M34 56 q-8 -14 2 -20" stroke="var(--toy-cream)" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M96 56 q8 -14 -2 -20" stroke="var(--toy-cream)" strokeWidth="7" fill="none" strokeLinecap="round" />

          <rect x="26" y="60" width="72" height="58" rx="26" fill="url(#vividHead)" stroke="#0A0610" strokeWidth="4" />

          {/* eye */}
          <motion.g
            animate={reducedMotion ? {} : { scaleY: [1, 1, 0.12, 1] }}
            transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
            style={{ transformOrigin: '62px 80px' }}
          >
            <circle cx="62" cy="80" r="5" fill="#0A0610" />
            <circle cx="63.6" cy="78.4" r="1.6" fill="var(--toy-cream)" />
          </motion.g>

          {/* snout */}
          <ellipse cx="52" cy="101" rx="25" ry="16" fill="#C08A63" stroke="#0A0610" strokeWidth="3.5" />
          <circle cx="44" cy="98" r="2.6" fill="#0A0610" />
          <circle cx="60" cy="98" r="2.6" fill="#0A0610" />
          <motion.path
            d="M45 107 q7 6 14 0"
            stroke="#0A0610"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            animate={reducedMotion ? {} : mood === 'eating' ? { scaleY: [1, 0.2, 1] } : { scaleY: [1, 0.85, 1] }}
            transition={{ duration: mood === 'eating' ? 0.34 : 3.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '52px 107px' }}
          />
        </g>
      </svg>
    </motion.div>
  );
}