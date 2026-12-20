import React from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardCheck, BookOpen, MessageCircle, Sparkles, Archive, Sprout, Map,
  Network, Mic, Gamepad2, ShoppingBag, BriefcaseBusiness, ScanEye, Users, Box,
} from 'lucide-react';

const ICONS = {
  clipboard: ClipboardCheck,
  book: BookOpen,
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
export default function QuickAccessGrid({ tools = [], reason }) {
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
    </div>
  );
}