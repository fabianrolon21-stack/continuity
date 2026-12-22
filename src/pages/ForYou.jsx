import {Suggestion} from '@/components/linked/BrainBasement';
import {Research} from '@/components/linked/Results';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import OwnList, {useOwn,useSummary} from '@/components/linked/OwnList';
import { projectQuickAccess } from '@/lib/bison/sanctuary/forYouProjector';
import {useFace,useNeeds} from '@/components/linked/Companion';
import Stamp from '@/components/toybox/Stamp';
import StickerToolCard from '@/components/toybox/StickerToolCard';
import BisonHudStrip from '@/components/foryou/BisonHudStrip';
import ToyBentoGrid from '@/components/foryou/ToyBentoGrid';
import AllToolsSheet from '@/components/foryou/AllToolsSheet';
import LatestCheckinCard from '@/components/foryou/LatestCheckinCard';
import BisonGrowthCard from '@/components/foryou/BisonGrowthCard';
import CognitiveInsights from '@/components/CognitiveInsights';
import { LayoutGrid, Brain } from 'lucide-react';
import { toyFeedback } from '@/lib/toybox/sound';

const BENTO = [
  { id: 'checkin', label: 'Check-in', route: '/checkin', icon: '📋', blurb: 'Log today, feed Bison', badge: 'daily' },
  { id: 'journal', label: 'Journal', route: '/journal', icon: '📖', blurb: 'Write it out' },
  { id: 'insights', label: 'Insights', route: '/insights', icon: '✨', blurb: 'Patterns so far' },
  { id: 'compression', label: 'Compression', route: '/compression-box', icon: '🎁', blurb: 'Randomness, budgets' },
  { id: 'garden', label: 'Garden', route: '/garden', icon: '🌱', blurb: 'Grow what you planted' },
  { id: 'room', label: 'Room', route: '/sanctuary', icon: '🏠', blurb: 'The living diorama' },
  { id: 'archives', label: 'Archives', route: '/archives', icon: '📦', blurb: 'Everything, searchable' },
  { id: 'toolkit', label: 'Bison Toolkit', route: '/bison', icon: '🧰', blurb: 'What Bison can reach' },
];

export default function ForYou() {
  const [quickAccess]=useState(()=>projectQuickAccess());
  const [allOpen, setAllOpen] = useState(false);
  const source=useOwn('CheckIn');
  const latestCheckin=source.rows[0];
  const cognitiveContext=useSummary();
  const faceState=useFace();
  const companion=useNeeds();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const quest = latestCheckin ? companion.hydration<40 ? 'Bison could use some water.' : companion.energy<40 ? 'Time for Bison to rest.' : 'Ask Bison to search your reflections.' : 'How’s your day going? Check in with Bison.';

  return (
    <div data-surface="for_you" className="min-h-screen px-4 pb-32 pt-4">
      <div className="mx-auto w-full max-w-xl space-y-3.5">
        <header className="flex items-start justify-between gap-2">
          <div>
            <p className="toy-font text-[10px] tracking-[0.22em] uppercase" style={{ color: 'var(--toy-spring)' }}>For you</p>
            <h1 className="toy-font text-[26px] leading-none font-extrabold mt-1" style={{ color: 'var(--toy-cream)', textShadow: '0 3px 0 var(--toy-outline)' }}>
              {greeting}.
            </h1>
          </div>
          <Stamp state={quickAccess.reason === 'cold_start' ? 'slacking' : 'lockedIn'} compact />
        </header>

        <Link to="/bison" className="toy-font flex items-center justify-between rounded-2xl px-4 py-3 font-bold" style={{background:'var(--toy-spring)', color:'var(--toy-outline)'}}>
          <span>Bison Studio</span><span className="text-sm">Chat & care</span>
        </Link>
        <BisonHudStrip
          energy={companion?.energy ?? 80}
          hydration={companion?.hydration ?? 80}
          hunger={companion?.hunger ?? 80}
          quest={quest}
          questRoute={latestCheckin ? '/bison' : '/checkin'}
        />

        <Suggestion/><Research compact/>
        <section>
          <p className="toy-font text-[10px] tracking-[0.18em] uppercase mb-2" style={{ color: 'var(--toy-ink-soft)' }}>
            {quickAccess.reason === 'cold_start' ? 'Start here' : 'Your top three'}
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {quickAccess.top.map((tool, i) => <StickerToolCard key={tool.id} tool={tool} index={i} />)}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <p className="toy-font text-[10px] tracking-[0.18em] uppercase" style={{ color: 'var(--toy-ink-soft)' }}>Your tools</p>
            <button
              type="button"
              onClick={() => { toyFeedback('boop'); setAllOpen(true); }}
              className="toy-press inline-flex items-center gap-1 min-h-[44px] toy-font text-[11px] font-extrabold no-tap-highlight"
              style={{ color: 'var(--toy-cyan)' }}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> All tools
            </button>
          </div>
          <ToyBentoGrid tiles={BENTO.slice(0,6)} />
        </section>

        <section className="toy-card p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="toy-font text-[10px] tracking-[0.18em] uppercase" style={{ color: 'var(--toy-ink-soft)' }}>Latest check-in</p>
            <Stamp state={latestCheckin ? 'ohFine' : 'meh'} compact />
          </div>
          <OwnList source={source} label="check-ins"/>
          {source.loaded && <LatestCheckinCard checkin={latestCheckin} />}
        </section>

        <section className="toy-card p-3">
          <p className="toy-font text-[10px] tracking-[0.18em] uppercase mb-2" style={{ color: 'var(--toy-ink-soft)' }}>Bison growth</p>
          <BisonGrowthCard initialState={faceState} />
        </section>

        {cognitiveContext && (
          <section className="toy-card p-3">
            <p className="toy-font text-[10px] tracking-[0.18em] uppercase mb-2 flex items-center gap-1.5" style={{ color: 'var(--toy-ink-soft)' }}>
              <Brain className="w-3 h-3" /> Cognitive insights
            </p>
            <CognitiveInsights context={cognitiveContext} frameless />
          </section>
        )}
      </div>

      <AllToolsSheet open={allOpen} onClose={() => setAllOpen(false)} />
    </div>
  );
}