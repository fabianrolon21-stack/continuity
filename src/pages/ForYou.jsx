import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { projectQuickAccess } from '@/lib/bison/sanctuary/forYouProjector';
import { FOR_YOU_CARDS, assertCardsAllowed } from '@/lib/bison/sanctuary/cardRules';
import { assertVisualCompliance } from '@/lib/bison/sanctuary/visualTokens';
import { buildCognitiveContext } from '@/lib/bison/cognitiveContext';
import SurfaceCard from '@/components/foryou/SurfaceCard';
import QuickAccessGrid from '@/components/foryou/QuickAccessGrid';
import LatestCheckinCard from '@/components/foryou/LatestCheckinCard';
import BisonGrowthCard from '@/components/foryou/BisonGrowthCard';
import CognitiveInsights from '@/components/CognitiveInsights';
import { Sparkles, ClipboardCheck, Brain, Sprout } from 'lucide-react';

export default function ForYou() {
  const [quickAccess, setQuickAccess] = useState({ top: [], rest: [], reason: 'cold_start' });
  const [latestCheckin, setLatestCheckin] = useState(null);
  const [cognitiveContext, setCognitiveContext] = useState(null);
  const [faceState, setFaceState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuickAccess(projectQuickAccess());

    Promise.all([
      base44.entities.CheckIn.list('-date', 1).catch(() => []),
      buildCognitiveContext().catch(() => null),
    ])
      .then(([checkins, context]) => {
        setLatestCheckin(checkins?.[0] || null);
        setCognitiveContext(context);
      })
      .then(() => base44.auth.me().then(u => setFaceState(u?.bison_face || null)).catch(() => {}))
      .finally(() => setLoading(false));

    if (import.meta.env.DEV) {
      try { assertCardsAllowed(FOR_YOU_CARDS, 'for_you'); } catch (e) { console.error(e.message); }
    }
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const node = document.querySelector('[data-surface="for_you"]');
    if (!node) return;
    const violations = assertVisualCompliance(node);
    if (violations.length > 0) console.error('[FOR_YOU_VISUAL]', violations);
  }, [loading]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div data-surface="for_you" className="min-h-screen bg-void px-4 lg:px-8 pt-16 lg:pt-8 pb-32">
      <div className="mx-auto w-full max-w-xl space-y-3">
        <header className="mb-5">
          <p className="text-[10px] tracking-[0.22em] text-mint uppercase">For you</p>
          <h1 className="font-heading text-xl font-semibold text-ink mt-1">{greeting}.</h1>
          <p className="text-[12px] text-ink-dim mt-1">Your three most-used surfaces, then the rest of today.</p>
        </header>

        <SurfaceCard title="Quick access" icon={Sparkles}>
          <QuickAccessGrid tools={quickAccess.top} rest={quickAccess.rest} reason={quickAccess.reason} />
        </SurfaceCard>

        <SurfaceCard title="Latest check-in" icon={ClipboardCheck}>
          {loading
            ? <div className="h-20 rounded-card bg-surface-alt animate-pulse" />
            : <LatestCheckinCard checkin={latestCheckin} />}
        </SurfaceCard>

        {cognitiveContext && (
          <SurfaceCard title="Cognitive insights" icon={Brain}>
            <CognitiveInsights context={cognitiveContext} frameless />
          </SurfaceCard>
        )}

        <SurfaceCard title="Bison growth" icon={Sprout}>
          {loading
            ? <div className="h-20 rounded-card bg-surface-alt animate-pulse" />
            : <BisonGrowthCard initialState={faceState} />}
        </SurfaceCard>
      </div>
    </div>
  );
}