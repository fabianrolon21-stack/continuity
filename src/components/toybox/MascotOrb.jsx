import React from 'react';
import { motion } from 'framer-motion';
import BisonFace from '@/components/toybox/BisonFace';

const RING = {
  1: 'var(--toy-cyan)',
  2: 'var(--toy-spring)',
  3: 'var(--toy-gold)',
  4: 'var(--toy-persimmon)',
  5: 'var(--toy-lucky)',
};

// The growth orb: a chunky toy with a mood ring and a face that breathes.
export default function MascotOrb({ phase = 1, mood = 'deadpan', size = 92, pulse = null, moodRing = true }) {
  const ring = RING[phase] || RING[1];

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {moodRing && (
        <div
          className="absolute inset-0 rounded-full"
          style={{ border: `5px solid ${ring}`, opacity: 0.55, boxShadow: `0 0 14px ${ring}` }}
        />
      )}
      <motion.div
        className="absolute inset-[6px] rounded-full flex items-center justify-center toy-breathe"
        style={{
          background: 'var(--toy-panel-hi)',
          border: '3px solid var(--toy-outline)',
          boxShadow: '0 5px 0 var(--toy-outline)',
        }}
        animate={
          pulse === 'anim_eat_happy' ? { scale: [1, 1.12, 1] }
            : pulse === 'anim_jump_playful' ? { y: [0, -10, 0, -5, 0] }
            : pulse ? { scale: [1, 1.18, 1], rotate: [0, 7, -7, 0] }
            : {}
        }
        transition={{ duration: pulse ? 0.85 : 4.4, repeat: pulse ? 0 : Infinity, ease: 'easeInOut' }}
      >
        <BisonFace mood={mood} size={size - 34} />
      </motion.div>
    </div>
  );
}