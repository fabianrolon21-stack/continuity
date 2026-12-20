import { useState } from 'react';
import BoxScreen from '@/components/compression/BoxScreen';
import ObserverLensScreen from '@/components/compression/ObserverLensScreen';
import LaplaceTrapScreen from '@/components/compression/LaplaceTrapScreen';
import PhilosophyGraphScreen from '@/components/compression/PhilosophyGraphScreen';

const SCREENS = [
  { id: 'box', label: 'The box' },
  { id: 'lens', label: 'Observer' },
  { id: 'laplace', label: 'Laplace' },
  { id: 'lineage', label: 'Lineage' },
];

export default function CompressionBox() {
  const [screen, setScreen] = useState('box');
  const [run, setRun] = useState(null);

  return (
    <div className="min-h-screen bg-void px-4 pt-16 lg:pt-8 pb-32">
      <div className="mx-auto w-full max-w-xl space-y-3">
        <header className="mb-2">
          <p className="text-[10px] tracking-[0.22em] text-mint uppercase">Compression box</p>
          <h1 className="font-heading text-xl font-semibold text-ink mt-1">
            Randomness is a relation.
          </h1>
          <p className="text-[12px] text-ink-dim mt-1 leading-relaxed">
            A process, an observer, and a budget. Move the budget and watch the word lose its footing.
          </p>
        </header>

        <nav className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
          {SCREENS.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`shrink-0 rounded-pill border px-3 py-1.5 text-[10px] font-medium no-tap-highlight ${
                screen === item.id
                  ? 'border-mint text-mint bg-surface'
                  : 'border-hairline text-ink-dim bg-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {screen === 'box' && <BoxScreen run={run} setRun={setRun} />}
        {screen === 'lens' && <ObserverLensScreen run={run} />}
        {screen === 'laplace' && <LaplaceTrapScreen />}
        {screen === 'lineage' && <PhilosophyGraphScreen />}
      </div>
    </div>
  );
}