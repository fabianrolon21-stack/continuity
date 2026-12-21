import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import ToySheet from '@/components/toybox/ToySheet';
import { TOOL_STATUS, toolsByGroup } from '@/lib/bison/tools/toolRegistry';
import { toyFeedback } from '@/lib/toybox/sound';

export default function AllToolsSheet({ open, onClose }) {
  const [query, setQuery] = useState('');
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return toolsByGroup()
      .map(({ group, tools }) => ({
        group,
        tools: q ? tools.filter(t => `${t.label} ${t.blurb}`.toLowerCase().includes(q)) : tools,
      }))
      .filter(g => g.tools.length > 0);
  }, [query]);

  return (
    <ToySheet open={open} onClose={onClose} title="All tools" subtitle="Everything the app can do">
      <div className="flex items-center gap-2 mb-3 px-3 py-2" style={{ background: 'var(--toy-panel-hi)', border: '2.5px solid var(--toy-outline)', borderRadius: 999 }}>
        <Search className="w-3.5 h-3.5" style={{ color: 'var(--toy-ink-soft)' }} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search tools"
          className="flex-1 bg-transparent outline-none text-[12px]"
          style={{ color: 'var(--toy-cream)' }}
        />
      </div>

      <div className="space-y-3 pb-2">
        {groups.map(({ group, tools }) => (
          <div key={group}>
            <p className="toy-font text-[10px] tracking-[0.18em] uppercase mb-1.5" style={{ color: 'var(--toy-ink-soft)' }}>{group}</p>
            <div className="space-y-1.5">
              {tools.map(tool => {
                const status = TOOL_STATUS[tool.status] || TOOL_STATUS.ready;
                return (
                  <Link
                    key={tool.id}
                    to={tool.route}
                    onClick={() => { toyFeedback('pop'); onClose(); }}
                    className="toy-press flex items-center gap-2 px-2.5 min-h-[48px] no-tap-highlight"
                    style={{ background: 'var(--toy-panel-hi)', border: '2.5px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 3px 0 var(--toy-outline)' }}
                  >
                    <span className="text-[15px]" aria-hidden="true">{tool.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block toy-font text-[11px] font-extrabold truncate" style={{ color: 'var(--toy-cream)' }}>{tool.label}</span>
                      <span className="block text-[10px] truncate" style={{ color: 'var(--toy-ink-soft)' }}>{tool.blurb}</span>
                    </span>
                    <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.5" style={{ background: status.tone, color: status.fg, border: '2px solid var(--toy-outline)', borderRadius: 999 }}>
                      {status.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
        {groups.length === 0 && (
          <p className="text-[12px] py-6 text-center" style={{ color: 'var(--toy-ink-soft)' }}>Nothing matches that. 摸鱼中.</p>
        )}
      </div>
    </ToySheet>
  );
}