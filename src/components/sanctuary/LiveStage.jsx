import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Gamepad2, Compass, Sparkles } from 'lucide-react';
import { emit } from '@/lib/events/eventBus';
import { useDecisionContext, boostDecision } from '@/lib/decision/decisionContext';
import VividBison from '@/components/sanctuary/VividBison';
import { toyFeedback } from '@/lib/toybox/sound';

const TOYS = [
  { id: 'ball', name: 'Ball', emoji: '🎾', insight: 'Playfulness lowers overthinking. Pick the reversible option.' },
  { id: 'frisbee', name: 'Frisbee', emoji: '🥏', insight: 'Distance brings clarity. Step back a day before committing.' },
  { id: 'plush', name: 'Plush', emoji: '🧸', insight: 'Comfort check: choose what protects your energy.' },
  { id: 'puzzle', name: 'Puzzle', emoji: '🧩', insight: 'Break the choice into three small tests, not one leap.' },
];

const FOODS = [
  { id: 'berry', name: 'Berry Bowl', emoji: '🫐', joy: 12, energy: 15, trust: 8, msg: 'Sweet clarity. Your brain decides better when it is fed.' },
  { id: 'apple', name: 'Crisp Apple', emoji: '🍎', joy: 8, energy: 20, trust: 10, msg: 'Crunch. A fresh angle on the dilemma just landed.' },
  { id: 'hay', name: 'Sweet Hay', emoji: '🌾', joy: 10, energy: 25, trust: 12, msg: 'Grounded. Trust your core values on this one.' },
];

const EXPLORE = [
  { label: 'Compress', to: '/compression-box', icon: '📦' },
  { label: 'Mirror', to: '/mirror', icon: '👁️' },
  { label: 'Garden', to: '/garden', icon: '🌱' },
  { label: 'Insights', to: '/insights', icon: '✨' },
];

const dockBtn = {
  border: '3px solid var(--toy-outline)',
  borderRadius: 14,
  boxShadow: '0 4px 0 var(--toy-outline)',
};

export default function LiveStage({ behavior, micro, emotion, reducedMotion = false }) {
  const decision = useDecisionContext();
  const [mood, setMood] = useState('idle');
  const [food, setFood] = useState(null);
  const [toy, setToy] = useState(null);
  const [dock, setDock] = useState(null);
  const [bursts, setBursts] = useState([]);
  const [speech, setSpeech] = useState('');
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const burst = (kind) => {
    const id = Date.now();
    const items = Array.from({ length: 6 }).map((_, i) => ({
      id: `${id}-${i}`,
      x: Math.random() * 150 - 75,
      y: Math.random() * -90 - 20,
      emoji: (kind === 'love' ? ['💚', '✨', '💛', '🌿'] : ['⭐', '⚡', '🎉', '✨'])[i % 4],
    }));
    setBursts(prev => [...prev, ...items]);
    later(() => setBursts(prev => prev.filter(b => !items.includes(b))), 1200);
  };

  const feed = (item) => {
    toyFeedback('pop');
    setFood(item);
    setMood('eating');
    setSpeech(item.msg);
    setDock(null);
    boostDecision({ clarity: 5, trust: item.trust, joy: item.joy, energy: item.energy }, item.msg);
    burst('love');
    emit('BISON_FED', { prop: item.id }, 'LiveStage');
    emit('BISON_CARE_ACTION', { action: 'feed', prop: item.id }, 'LiveStage');
    later(() => { setMood('idle'); setFood(null); }, 2200);
  };

  const play = (item) => {
    toyFeedback('boop');
    setToy(item);
    setMood('playing');
    setSpeech(item.insight);
    setDock(null);
    boostDecision({ clarity: 8, trust: 7, joy: 14, energy: -6 }, item.insight);
    burst('spark');
    emit('BISON_PLAY_REQUESTED', { prop: item.id }, 'LiveStage');
    emit('BISON_CARE_ACTION', { action: 'play', prop: item.id }, 'LiveStage');
    later(() => {
      setMood('happy');
      later(() => { setMood('idle'); setToy(null); }, 900);
    }, 1600);
  };

  const line = speech
    || (decision.dilemma
      ? `Still holding "${decision.dilemma}". Feed me or throw a toy, then open Compression.`
      : 'No dilemma loaded yet. Log a check-in so I know what we are deciding.');

  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      {/* Speech */}
      <div className="absolute inset-x-0 flex justify-center px-6 bottom-[calc(var(--nav-height)+286px)] lg:bottom-[236px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={line}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="toy-bubble px-3 py-2 max-w-[280px] text-center"
          >
            <p className="text-[11px] leading-snug font-medium" style={{ color: '#1E1626' }}>{line}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bison, center stage */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[calc(var(--nav-height)+116px)] lg:bottom-[86px] pointer-events-auto">
        <button type="button" onClick={() => play(TOYS[0])} className="no-tap-highlight" aria-label="Play with Bison">
          <VividBison mood={mood} reducedMotion={reducedMotion} />
        </button>
      </div>

      {/* Dropping food */}
      <AnimatePresence>
        {food && (
          <motion.div
            initial={{ y: -140, scale: 0.6, rotate: -25, opacity: 0 }}
            animate={{ y: [-140, 0, -18, 0], scale: 1.15, rotate: 0, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 14 }}
            className="absolute left-1/2 -translate-x-1/2 bottom-[calc(var(--nav-height)+210px)] lg:bottom-[178px] text-4xl pointer-events-none"
            style={{ filter: 'drop-shadow(0 0 14px rgba(123,220,91,0.75))' }}
          >
            {food.emoji}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bouncing toy */}
      <AnimatePresence>
        {toy && (
          <motion.div
            initial={{ x: -110, y: 0, rotate: -180, opacity: 0 }}
            animate={{ x: [-90, 70, -10, 50, 0], y: [0, -75, 0, -40, 0], rotate: 360, opacity: 1 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="absolute left-1/2 -translate-x-1/2 bottom-[calc(var(--nav-height)+210px)] lg:bottom-[178px] text-4xl pointer-events-none"
            style={{ filter: 'drop-shadow(0 0 16px rgba(88,211,232,0.8))' }}
          >
            {toy.emoji}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bursts */}
      {bursts.map(b => (
        <motion.span
          key={b.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0.8 }}
          animate={{ opacity: 0, x: b.x, y: b.y, scale: 1.5 }}
          transition={{ duration: 1.1 }}
          className="absolute left-1/2 bottom-[calc(var(--nav-height)+190px)] text-lg pointer-events-none"
        >
          {b.emoji}
        </motion.span>
      ))}

      {/* Toy rack on the floor */}
      <div className="absolute inset-x-0 flex justify-center gap-2 bottom-[calc(var(--nav-height)+74px)] lg:bottom-[56px] pointer-events-auto px-3">
        {TOYS.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => play(t)}
            className="toy-press flex flex-col items-center justify-center w-[54px] h-[46px] no-tap-highlight"
            style={{
              background: toy?.id === t.id ? 'var(--toy-spring)' : 'rgba(10,6,16,0.62)',
              border: '2.5px solid var(--toy-outline)',
              borderRadius: 13,
              boxShadow: '0 3px 0 var(--toy-outline)',
            }}
            aria-label={`Play with the ${t.name}`}
          >
            <span className="text-[17px] leading-none" aria-hidden="true">{t.emoji}</span>
            <span className="toy-font text-[8px] font-extrabold mt-0.5" style={{ color: toy?.id === t.id ? '#12200F' : 'var(--toy-cream)' }}>
              {t.name}
            </span>
          </button>
        ))}
      </div>

      {/* Bottom action dock — never covers the Bison */}
      <div className="absolute inset-x-3 bottom-[calc(var(--nav-height)+10px)] lg:bottom-3 pointer-events-auto">
        <AnimatePresence>
          {dock && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-2"
            >
              <div className="toy-card p-2">
                {dock === 'care' && (
                  <div className="grid grid-cols-3 gap-2">
                    {FOODS.map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => feed(f)}
                        className="toy-press flex flex-col items-center gap-0.5 py-2 no-tap-highlight"
                        style={{ background: 'var(--toy-spring)', border: '2.5px solid var(--toy-outline)', borderRadius: 12, boxShadow: '0 3px 0 var(--toy-outline)' }}
                      >
                        <span className="text-[17px] leading-none" aria-hidden="true">{f.emoji}</span>
                        <span className="toy-font text-[9px] font-extrabold" style={{ color: '#12200F' }}>{f.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                {dock === 'play' && (
                  <div className="grid grid-cols-2 gap-2">
                    {TOYS.map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => play(t)}
                        className="toy-press flex items-center gap-2 px-2 py-2 no-tap-highlight"
                        style={{ background: 'var(--toy-cyan)', border: '2.5px solid var(--toy-outline)', borderRadius: 12, boxShadow: '0 3px 0 var(--toy-outline)' }}
                      >
                        <span className="text-[15px]" aria-hidden="true">{t.emoji}</span>
                        <span className="toy-font text-[10px] font-extrabold" style={{ color: '#0A0610' }}>{t.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                {dock === 'explore' && (
                  <div className="grid grid-cols-4 gap-2">
                    {EXPLORE.map(item => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => { toyFeedback('chime'); setDock(null); }}
                        className="toy-press flex flex-col items-center gap-0.5 py-2 no-tap-highlight"
                        style={{ background: 'var(--toy-cream)', border: '2.5px solid var(--toy-outline)', borderRadius: 12, boxShadow: '0 3px 0 var(--toy-outline)' }}
                      >
                        <span className="text-[15px]" aria-hidden="true">{item.icon}</span>
                        <span className="toy-font text-[8px] font-extrabold" style={{ color: '#1E1626' }}>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => { toyFeedback('pop'); setDock(dock === 'care' ? null : 'care'); }}
            className="toy-press min-h-[46px] flex items-center justify-center gap-1.5 toy-font text-[11px] font-extrabold no-tap-highlight"
            style={{ ...dockBtn, background: dock === 'care' ? 'var(--toy-spring)' : 'var(--toy-panel-hi)', color: dock === 'care' ? '#12200F' : 'var(--toy-cream)' }}
          >
            <Heart className="w-3.5 h-3.5" strokeWidth={2.8} /> Care
          </button>
          <button
            type="button"
            onClick={() => { toyFeedback('boop'); setDock(dock === 'play' ? null : 'play'); }}
            className="toy-press min-h-[46px] flex items-center justify-center gap-1.5 toy-font text-[11px] font-extrabold no-tap-highlight"
            style={{ ...dockBtn, background: dock === 'play' ? 'var(--toy-cyan)' : 'var(--toy-panel-hi)', color: dock === 'play' ? '#0A0610' : 'var(--toy-cream)' }}
          >
            <Gamepad2 className="w-3.5 h-3.5" strokeWidth={2.8} /> Play
          </button>
          <button
            type="button"
            onClick={() => { toyFeedback('pop'); setDock(dock === 'explore' ? null : 'explore'); }}
            className="toy-press min-h-[46px] flex items-center justify-center gap-1.5 toy-font text-[11px] font-extrabold no-tap-highlight"
            style={{ ...dockBtn, background: dock === 'explore' ? 'var(--toy-gold)' : 'var(--toy-panel-hi)', color: dock === 'explore' ? '#1E1626' : 'var(--toy-cream)' }}
          >
            <Compass className="w-3.5 h-3.5" strokeWidth={2.8} /> Explore
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 mt-1.5">
          <span className="toy-font text-[9px] font-extrabold" style={{ color: 'var(--toy-spring)' }}>CLARITY {decision.clarity}%</span>
          <Sparkles className="w-3 h-3" style={{ color: 'var(--toy-gold)' }} />
          <span className="toy-font text-[9px] font-extrabold" style={{ color: 'var(--toy-cyan)' }}>TRUST {decision.trust}%</span>
        </div>
      </div>
    </div>
  );
}