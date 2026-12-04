import { Link } from 'react-router-dom';
import { MessageCircle, Sparkles, BookOpen } from 'lucide-react';
import { TABS, resolveActiveTab } from '@/lib/bison/sanctuary/tabCoalescer';

const ICONS = { bison: MessageCircle, for_you: Sparkles, reflect: BookOpen };

// Exactly three tabs. The invariant is enforced in tabCoalescer, not here.
export default function MobileNav({ pathname }) {
  const activeTab = resolveActiveTab(pathname);

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)' }}
    >
      <div className="mx-auto max-w-md rounded-pill border border-hairline bg-surface flex items-center px-1 shadow-lg">
        {TABS.map(tab => {
          const Icon = ICONS[tab.id] || Sparkles;
          const active = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              to={tab.route}
              className="relative flex flex-col items-center gap-1 py-2 flex-1 touch-target no-tap-highlight"
              style={{ color: active ? 'var(--mint)' : 'var(--ink-mute)' }}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-medium tracking-wide">{tab.label}</span>
              <span
                className="absolute bottom-0 h-[2px] rounded-pill transition-all"
                style={{
                  width: active ? '18px' : '0px',
                  backgroundColor: 'var(--mint)',
                  transitionDuration: 'var(--motion-fast)',
                  transitionTimingFunction: 'var(--motion-ease)',
                }}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}