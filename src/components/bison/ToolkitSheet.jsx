import { Link } from 'react-router-dom';
import ToySheet from '@/components/toybox/ToySheet';
import { TOOL_STATUS, toolsByGroup, toolkitCounts } from '@/lib/bison/tools/toolRegistry';
import { toyFeedback } from '@/lib/toybox/sound';

// The capability Pokédex: every tool, its status, and a way in.
export default function ToolkitSheet({ open, onClose }) {
  const groups = toolsByGroup();
  const counts = toolkitCounts();

  return (
    <ToySheet open={open} onClose={onClose} title="Bison Toolkit" subtitle={`${counts.ready} ready · ${counts.local} local · ${counts.permission} need permission`}>
      <div className="space-y-3 pb-2">
        {groups.map(({ group, tools }) => (
          <div key={group}>
            <p className="toy-font text-[10px] tracking-[0.18em] uppercase mb-1.5" style={{ color: 'var(--toy-ink-soft)' }}>{group}</p>
            <div className="space-y-1.5">
              {tools.map(tool => {
                const status = TOOL_STATUS[tool.status] || TOOL_STATUS.ready;
                return (
                  <div
                    key={tool.id}
                    className="flex items-center gap-2 px-2.5 py-2"
                    style={{ background: 'var(--toy-panel-hi)', border: '2.5px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 3px 0 var(--toy-outline)' }}
                  >
                    <span className="text-[15px] shrink-0" aria-hidden="true">{tool.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="toy-font text-[11px] font-extrabold truncate" style={{ color: 'var(--toy-cream)' }}>{tool.label}</p>
                      <p className="text-[10px] truncate" style={{ color: 'var(--toy-ink-soft)' }}>{tool.blurb}</p>
                    </div>
                    <span
                      className="shrink-0 text-[9px] font-bold px-1.5 py-0.5"
                      style={{ background: status.tone, color: status.fg, border: '2px solid var(--toy-outline)', borderRadius: 999 }}
                    >
                      {status.label}
                    </span>
                    <Link
                      to={tool.route}
                      onClick={() => { toyFeedback('pop'); onClose(); }}
                      className="toy-press shrink-0 min-h-[36px] px-2 flex items-center toy-font text-[10px] font-extrabold no-tap-highlight"
                      style={{ background: 'var(--toy-cream)', color: '#1E1626', border: '2.5px solid var(--toy-outline)', borderRadius: 10, boxShadow: '0 3px 0 var(--toy-outline)' }}
                    >
                      Try
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <p className="text-[10px] leading-relaxed pb-2" style={{ color: 'var(--toy-ink-soft)' }}>
          Deletes never happen without you saying yes in the conversation. Ask Bison "list your tools and access" and it answers from this list.
        </p>
      </div>
    </ToySheet>
  );
}