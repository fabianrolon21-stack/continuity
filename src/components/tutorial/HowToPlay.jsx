import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import { BisonLogo, ClarityBadge } from '@/components/brand/BisonLogo';
import { toyFeedback } from '@/lib/toybox/sound';

const KEY = 'bison.howto.v1';

const STEPS = [
  {
    icon: '📋',
    title: 'Check-in & Journal hold the dilemma',
    body: 'Say how today feels and what you are weighing. Both write to one shared decision record, so every other hub already knows the choice.',
    route: '/checkin',
    cta: 'Log a check-in',
  },
  {
    icon: '👁️',
    title: 'Mirror & Compression split it open',
    body: 'Mirror names the bias and the mood behind the call. Compression turns the dilemma into two honest options and shows the tradeoff.',
    route: '/mirror',
    cta: 'Open Mirror',
  },
  {
    icon: '🦬',
    title: 'Sanctuary lets Bison react',
    body: 'Feed, play and care in the room. Bison chews, jumps and blinks, and answers with guidance tied to the dilemma you are holding. Care raises Clarity and Trust.',
    route: '/sanctuary',
    cta: 'Enter the room',
  },
  {
    icon: '✨',
    title: 'Insights, Garden & Toolkit remember',
    body: 'Every choice feeds your pattern view, the habit garden and the decision frameworks in the toolkit, so the next call is faster.',
    route: '/insights',
    cta: 'See your patterns',
  },
];

export default function HowToPlay() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setOpen(true); } catch (e) {}
    const onOpen = () => { setStep(0); setOpen(true); };
    window.addEventListener('bison:how-to-play', onOpen);
    return () => window.removeEventListener('bison:how-to-play', onOpen);
  }, []);

  const close = () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    setOpen(false);
  };

  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-5" style={{ background: 'rgba(10,6,16,0.72)' }}>
          <motion.div
            initial={{ scale: 0.9, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="toy-card p-5 w-full max-w-sm relative"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close tutorial"
              className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center toy-press no-tap-highlight"
              style={{ background: 'var(--toy-cream)', border: '2.5px solid var(--toy-outline)', borderRadius: 999, boxShadow: '0 3px 0 var(--toy-outline)' }}
            >
              <X className="w-3.5 h-3.5" style={{ color: '#1E1626' }} strokeWidth={3} />
            </button>

            <div className="flex items-center gap-2 mb-3 pr-9">
              <BisonLogo size={34} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="toy-font text-[13px] font-extrabold leading-none" style={{ color: 'var(--toy-cream)' }}>BISON</span>
                  <span className="text-[9px] leading-none" style={{ color: 'var(--toy-ink-soft)' }}>•</span>
                  <ClarityBadge compact />
                </div>
                <span className="toy-font text-[9px] tracking-[0.16em] uppercase" style={{ color: 'var(--toy-ink-soft)' }}>
                  How to decide · {step + 1}/{STEPS.length}
                </span>
              </div>
            </div>

            <div className="text-[38px] leading-none mb-2 toy-breathe" aria-hidden="true">{current.icon}</div>
            <h2 className="toy-font text-[18px] font-extrabold" style={{ color: 'var(--toy-cream)' }}>{current.title}</h2>
            <p className="text-[12px] mt-1.5 leading-relaxed" style={{ color: 'var(--toy-ink-soft)' }}>{current.body}</p>

            <Link
              to={current.route}
              onClick={() => { toyFeedback('chime'); close(); }}
              className="toy-press mt-4 min-h-[44px] flex items-center justify-center toy-font text-[12px] font-extrabold no-tap-highlight"
              style={{ background: 'var(--toy-spring)', color: '#12200F', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 4px 0 var(--toy-outline)' }}
            >
              Try it now
            </Link>

            <div className="flex items-center justify-between mt-3">
              <button
                type="button"
                onClick={() => { toyFeedback('boop'); setStep(s => Math.max(0, s - 1)); }}
                disabled={step === 0}
                className="toy-press min-h-[44px] px-3 flex items-center gap-1 toy-font text-[11px] font-bold disabled:opacity-40"
                style={{ color: 'var(--toy-ink-soft)' }}
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back
              </button>
              <div className="flex gap-1">
                {STEPS.map((_, i) => (
                  <span key={i} style={{ width: i === step ? 14 : 5, height: 5, borderRadius: 999, background: i === step ? 'var(--toy-spring)' : 'var(--toy-ink-soft)', transition: 'width 200ms ease' }} />
                ))}
              </div>
              <button
                type="button"
                onClick={() => { toyFeedback('pop'); last ? close() : setStep(s => s + 1); }}
                className="toy-press min-h-[44px] px-3 flex items-center gap-1 toy-font text-[11px] font-extrabold"
                style={{ color: 'var(--toy-cyan)' }}
              >
                {last ? 'Done' : 'Next'} <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}