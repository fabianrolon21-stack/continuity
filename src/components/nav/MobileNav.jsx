import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle, Sparkles, BookOpen, LayoutGrid } from 'lucide-react';
import { TABS, resolveActiveTab } from '@/lib/bison/sanctuary/tabCoalescer';
import { toyFeedback } from '@/lib/toybox/sound';

const ICONS = { bison: MessageCircle, for_you: Sparkles, reflect: BookOpen };

// Exactly three tabs. The invariant is enforced in tabCoalescer, not here.
export default function MobileNav({ pathname, onOpenDrawer }) {
  const activeTab = resolveActiveTab(pathname);

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)' }}
    >
      <div
        className="mx-auto max-w-md flex items-center gap-1 p-1.5"
        style={{
          background: 'var(--toy-panel)',
          border: '3px solid var(--toy-outline)',
          borderRadius: 999,
          boxShadow: '0 6px 0 var(--toy-outline), 0 10px 22px rgba(0,0,0,0.45)',
        }}
      >
        {TABS.map(tab => {
          const Icon = ICONS[tab.id] || Sparkles;
          const active = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              to={tab.route}
              onClick={() => toyFeedback('pop')}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[44px] toy-press no-tap-highlight"
              style={{
                borderRadius: 999,
                background: active ? 'var(--toy-spring)' : 'transparent',
                border: active ? '2.5px solid var(--toy-outline)' : '2.5px solid transparent',
                boxShadow: active ? '0 3px 0 var(--toy-outline)' : 'none',
              }}
            >
              <motion.span
                animate={active ? { y: [0, -2, 0] } : { y: 0 }}
                transition={{ duration: 0.6, repeat: active ? Infinity : 0, repeatDelay: 1.6 }}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={2.6} style={{ color: active ? '#12200F' : 'var(--toy-ink-soft)' }} />
              </motion.span>
              <span className="toy-font text-[10px] font-extrabold" style={{ color: active ? '#12200F' : 'var(--toy-ink-soft)' }}>
                {tab.label}
              </span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => { toyFeedback('boop'); onOpenDrawer?.(); }}
          aria-label="More screens"
          className="relative flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[44px] toy-press no-tap-highlight"
          style={{ borderRadius: 999, border: '2.5px solid transparent' }}
        >
          <LayoutGrid className="w-[18px] h-[18px]" strokeWidth={2.6} style={{ color: 'var(--toy-ink-soft)' }} />
          <span className="toy-font text-[10px] font-extrabold" style={{ color: 'var(--toy-ink-soft)' }}>More</span>
        </button>
      </div>
    </nav>
  );
}