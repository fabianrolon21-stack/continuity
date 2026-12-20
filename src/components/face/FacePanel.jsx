import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { eventBus } from '@/lib/events/eventBus';
import { loadFaceState, interact, setSfxEnabled } from '@/lib/bison/face/faceEngine';
import { PHASE_CONFIG, EGGS, progressToNextPhase } from '@/lib/bison/face/faceConfig';
import { playFaceSfx } from '@/lib/bison/face/faceSfx';
import { Apple, Gamepad2, Volume2, VolumeX, Sparkles } from 'lucide-react';
import MascotOrb from '@/components/toybox/MascotOrb';
import { MOOD_FOR_PHASE } from '@/components/toybox/BisonFace';
import GameMeter from '@/components/toybox/GameMeter';
import ToyButton from '@/components/toybox/ToyButton';

export default function FacePanel({ state: initial, onChange, frameless = false }) {
  const [state, setState] = useState(initial);
  const [pulse, setPulse] = useState(null);
  const [evolution, setEvolution] = useState(null);

  useEffect(() => { if (!state) loadFaceState().then(setState); }, [state]);

  const apply = (result, kind) => {
    if (!result) return;
    setState(result.state);
    onChange?.(result.state);
    setPulse(result.animation);
    setTimeout(() => setPulse(null), 1200);
    playFaceSfx(result.evolved ? 'evolve' : kind, result.state.sfxEnabled);
    if (result.evolved) {
      setEvolution({ phase: result.state.phase, from: result.fromPhase });
      setTimeout(() => setEvolution(null), 6000);
    }
  };

  // Existing sanctuary interactions also count toward growth.
  useEffect(() => {
    const un1 = eventBus.subscribe('BISON_FED', () => interact('feed').then(r => apply(r, 'feed')));
    const un2 = eventBus.subscribe('BISON_PLAY_REQUESTED', () => interact('play').then(r => apply(r, 'play')));
    return () => { un1(); un2(); };
  }, []);

  if (!state) return null;
  const cfg = PHASE_CONFIG[state.phase];
  const egg = EGGS.find(e => e.id === state.eggColor) || EGGS[0];
  const { next, percent } = progressToNextPhase(state.growthPoints, state.phase);

  return (
    <div className={frameless ? 'relative overflow-hidden' : 'glass framed rounded-2xl p-5 relative overflow-hidden'}>
      <AnimatePresence>
        {evolution && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-gold/10"
          >
            <Sparkles className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-gold">Bison grew — Phase {evolution.phase}: {PHASE_CONFIG[evolution.phase].label}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Unlocked: {PHASE_CONFIG[evolution.phase].unlockedFeatures.join(' · ').replace(/_/g, ' ')}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-4">
        <MascotOrb
          phase={state.phase}
          mood={MOOD_FOR_PHASE[state.phase] || 'deadpan'}
          pulse={pulse}
          size={84}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Phase {state.phase} · {cfg.label}</p>
            <button
              onClick={() => setSfxEnabled(!state.sfxEnabled).then(s => { setState(s); onChange?.(s); })}
              className="text-muted-foreground hover:text-foreground no-tap-highlight"
              aria-label={state.sfxEnabled ? 'Turn Face sounds off' : 'Turn Face sounds on'}
            >
              {state.sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
          <div className="mt-2">
            <GameMeter label="Growth" value={percent} max={100} suffix="%" tone="gold" />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5">
            {next ? `${state.growthPoints} growth · ${percent}% to Phase ${next}` : `${state.growthPoints} growth · fully grown`}
          </p>
        </div>
      </div>

      <div className="relative flex gap-2 mt-4">
        {pulse && (
          <span className="toy-float-up toy-font absolute -top-2 left-1/2 -translate-x-1/2 text-[15px] font-extrabold" style={{ color: 'var(--toy-gold)', textShadow: '0 2px 0 var(--toy-outline)' }}>
            +1
          </span>
        )}
        <ToyButton
          tone="spring"
          sound="chime"
          className="flex-1"
          onClick={() => interact('feed').then(r => apply(r, 'feed'))}
        >
          <Apple className="w-4 h-4" /> Feed
        </ToyButton>
        <ToyButton
          tone="persimmon"
          sound="whirr"
          className="flex-1"
          onClick={() => interact('play').then(r => apply(r, 'play'))}
        >
          <Gamepad2 className="w-4 h-4" /> Play
        </ToyButton>
      </div>

      <p className="text-[10px] text-muted-foreground/70 mt-3">
        Growth is a progression layer: it changes how Bison presents itself and which features are unlocked. It never changes safety, privacy, or your authority.
      </p>
    </div>
  );
}