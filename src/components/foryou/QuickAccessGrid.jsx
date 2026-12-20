import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardCheck, BookOpen, MessageCircle, Sparkles, Archive, Sprout, Map,
  Network, Mic, Gamepad2, ShoppingBag, BriefcaseBusiness, ScanEye, Users, Box,
  ChevronDown, ChevronUp,
} from 'lucide-react';

const ICONS = {
  checkin: ClipboardCheck,
  clipboard: ClipboardCheck,
  book: BookOpen,
  chat: MessageCircle,
  message: MessageCircle,
  sparkles: Sparkles,
  archive: Archive,
  sprout: Sprout,
  map: Map,
  network: Network,
  mic: Mic,
  gamepad: Gamepad2,
  bag: ShoppingBag,
  briefcase: BriefcaseBusiness,
  scan: ScanEye,
  users: Users,
  box: Box,
};

// The projector's output, rendered. It reorders a menu — nothing more.
export default function QuickAccessGrid({ tools = [], rest = [], reason }) {
  const [showAll, setShowAll] = useState(false);

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {tools.map(tool => {
          const Icon = ICONS[tool.icon] || Sparkles;
          return (
            <Link
              key={tool.id}
              to={tool.route}
              className="rounded-card border border-hairline bg-surface-alt px-2.5 py-3 flex flex-col items-center gap-2 text-center no-tap-highlight transition-colors"
              style={{ transitionDuration: 'var(--motion-fast)' }}
            >
              <Icon className="w-4 h-4 text-mint" />
              <span className="text-[10px] font-medium text-ink leading-tight">{tool.label}</span>
            </Link>
          );
        })}
      </div>
      <p className="text-[10px] text-ink-mute mt-2">
        {reason === 'cold_start'
          ? 'Suggested while Bison learns your rhythm.'
          : 'Your three most-used surfaces.'}
      </p>

      {rest.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setShowAll(v => !v)}
            className="mt-2 flex items-center gap-1 text-[11px] text-ink-dim hover:text-ink"
          >
            {showAll ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {showAll ? 'Show less' : 'See all'}
          </button>

          {showAll && (
            <div className="mt-2 divide-y divide-hairline">
              {rest.map(tool => {
                const Icon = ICONS[tool.icon] || Sparkles;
                return (
                  <Link
                    key={tool.id}
                    to={tool.route}
                    className="flex items-center gap-2.5 py-2 no-tap-highlight"
                  >
                    <Icon className="w-3.5 h-3.5 text-ink-dim shrink-0" />
                    <span className="text-[11px] text-ink flex-1">{tool.label}</span>
                    {tool.count > 0 && <span className="text-[10px] text-ink-mute">{tool.count}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}