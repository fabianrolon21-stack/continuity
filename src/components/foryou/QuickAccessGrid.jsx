import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import StickerToolCard from '@/components/toybox/StickerToolCard';
import { toyFeedback } from '@/lib/toybox/sound';

const ICONS = {
  checkin: '📋', book: '📖', chat: '💬', sparkles: '✨', archive: '🗄️',
  sprout: '🌱', map: '🗺️', network: '🕸️', mic: '🎙️', gamepad: '🎮',
  bag: '🛍️', briefcase: '💼', scan: '👁️', users: '👥', box: '🎁',
};

// Top three as collectible stickers. The rest live behind "See all".
export default function QuickAccessGrid({ tools = [], rest = [], reason }) {
  const [showAll, setShowAll] = useState(false);

  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5">
        {tools.map((tool, i) => <StickerToolCard key={tool.id} tool={tool} index={i} />)}
      </div>
      <p className="text-[10px] mt-2.5" style={{ color: 'var(--toy-ink-soft)' }}>
        {reason === 'cold_start'
          ? 'Suggested while Bison learns your rhythm. 摸鱼中 approved.'
          : 'Your three most-used surfaces.'}
      </p>

      {rest.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => { toyFeedback('boop'); setShowAll(v => !v); }}
            className="mt-2 inline-flex items-center gap-1 min-h-[44px] toy-font text-[11px] font-bold focus-visible:outline-none"
            style={{ color: 'var(--toy-cyan)' }}
          >
            {showAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showAll ? 'Show less' : 'See all'}
          </button>

          {showAll && (
            <div className="mt-1 space-y-1.5">
              {rest.map(tool => (
                <Link
                  key={tool.id}
                  to={tool.route}
                  onClick={() => toyFeedback('pop')}
                  className="toy-press flex items-center gap-2.5 px-3 py-2.5 no-tap-highlight"
                  style={{
                    background: 'var(--toy-panel-hi)',
                    border: '2.5px solid var(--toy-outline)',
                    borderRadius: 14,
                    boxShadow: '0 3px 0 var(--toy-outline)',
                  }}
                >
                  <span className="text-[15px]" aria-hidden="true">{ICONS[tool.icon] || '🎈'}</span>
                  <span className="toy-font text-[12px] font-bold flex-1" style={{ color: 'var(--toy-cream)' }}>{tool.label}</span>
                  {tool.count > 0 && (
                    <span className="text-[10px] font-bold" style={{ color: 'var(--toy-ink-soft)' }}>{tool.count}</span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}