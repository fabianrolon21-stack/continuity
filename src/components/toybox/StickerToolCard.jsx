import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { toyFeedback } from '@/lib/toybox/sound';

const ICONS = {
  checkin: '📋', book: '📖', chat: '💬', sparkles: '✨', archive: '🗄️',
  sprout: '🌱', map: '🗺️', network: '🕸️', mic: '🎙️', gamepad: '🎮',
  bag: '🛍️', briefcase: '💼', scan: '👁️', users: '👥', box: '🎁',
};

// A collectible sticker card: varied tilt, chunky press, usage spark.
export default function StickerToolCard({ tool, index = 0 }) {
  const tilt = [-2.2, 1.6, -1.1][index % 3];
  const tones = ['var(--toy-spring)', 'var(--toy-persimmon)', 'var(--toy-cyan)'];
  const tone = tones[index % 3];

  return (
    <Link
      to={tool.route}
      onClick={() => toyFeedback('pop')}
      className="toy-press block rounded-[20px] px-2.5 py-3 min-h-[104px] flex flex-col items-center justify-center gap-1.5 text-center no-tap-highlight"
      style={{
        background: 'var(--toy-cream)',
        border: '3px solid var(--toy-outline)',
        boxShadow: '0 6px 0 var(--toy-outline)',
        transform: `rotate(${tilt}deg)`,
        color: '#1E1626',
      }}
    >
      <span className="text-[22px] leading-none" aria-hidden="true">{ICONS[tool.icon] || '🎈'}</span>
      <span className="toy-font text-[12px] font-extrabold leading-tight">{tool.label}</span>
      {tool.count > 0 ? (
        <span
          className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full"
          style={{ background: tone, border: '2px solid var(--toy-outline)' }}
        >
          <Sparkles className="w-2.5 h-2.5" /> {tool.count}
        </span>
      ) : (
        <span className="text-[10px] font-semibold opacity-50">new!</span>
      )}
    </Link>
  );
}