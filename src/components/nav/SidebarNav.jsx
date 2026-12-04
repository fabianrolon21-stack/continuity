import { Link } from 'react-router-dom';
import { MessageCircle, Sparkles, BookOpen, Sprout, UserRound } from 'lucide-react';
import { TABS, resolveActiveTab } from '@/lib/bison/sanctuary/tabCoalescer';

const ICONS = { bison: MessageCircle, for_you: Sparkles, reflect: BookOpen };

// Desktop keeps the same three primary destinations. The surfaces that stopped
// being tabs (Grow, You) stay reachable below the hairline.
const SECONDARY = [
  { id: 'grow', label: 'Grow', route: '/garden', icon: Sprout },
  { id: 'you', label: 'You', route: '/settings', icon: UserRound },
];

export default function SidebarNav({ pathname }) {
  const activeTab = resolveActiveTab(pathname);

  return (
    <nav className="flex-1 px-3 space-y-1">
      {TABS.map(tab => {
        const Icon = ICONS[tab.id] || Sparkles;
        const active = activeTab === tab.id;
        return (
          <Link
            key={tab.id}
            to={tab.route}
            className="relative flex items-center gap-3 px-3 py-3 rounded-xl text-sm no-tap-highlight transition-colors"
            style={{
              color: active ? 'var(--mint)' : 'hsl(268 8% 60%)',
              backgroundColor: active ? 'rgba(95, 227, 161, 0.08)' : 'transparent',
              transitionDuration: 'var(--motion-base)',
              transitionTimingFunction: 'var(--motion-ease)',
            }}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="font-medium">{tab.label}</span>
          </Link>
        );
      })}

      <div className="pt-3 mt-3 border-t border-border/60 space-y-1">
        {SECONDARY.map(item => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              to={item.route}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground no-tap-highlight"
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}