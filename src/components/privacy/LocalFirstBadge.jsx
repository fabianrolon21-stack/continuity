import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Globe, ShieldAlert } from 'lucide-react';
import { loadPolicy, connectivityState } from '@/lib/bison/privacy/firewallPolicy';

// The user should never have to wonder what the privacy state is.
// Die-cut sticker pill with a tiny blinking lock dot.
export default function LocalFirstBadge() {
  const [state, setState] = useState({ mode: 'LOCAL', open: [] });

  useEffect(() => {
    const read = () => loadPolicy({ force: true }).then(p => setState(connectivityState(p)));
    read();
    const t = setInterval(read, 20000);
    return () => clearInterval(t);
  }, []);

  const config = {
    LOCAL: { Icon: Lock, color: '#7BDC5B', fg: '#12200F', label: 'LOCAL', note: 'Nothing leaves your device' },
    ONLINE: { Icon: Globe, color: '#FFC94A', fg: '#1E1626', label: 'ONLINE', note: state.open.map(c => c.label).join(' · ') },
    LOCKDOWN: { Icon: ShieldAlert, color: '#E8453C', fg: '#FBF3E2', label: 'LOCKDOWN', note: 'All external activity halted' },
  }[state.mode];

  const { Icon } = config;

  return (
    <Link
      to="/privacy"
      className="toy-press inline-flex items-center gap-1.5 pl-2 pr-3 py-1.5 no-tap-highlight max-w-[230px]"
      style={{
        background: config.color,
        color: config.fg,
        border: '2.5px solid var(--toy-outline)',
        borderRadius: 999,
        boxShadow: '0 3px 0 var(--toy-outline)',
        transform: 'rotate(-1.5deg)',
      }}
    >
      <span className="relative flex items-center justify-center w-4 h-4 shrink-0">
        <Icon className="w-3.5 h-3.5" />
        <span
          className="toy-blink absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full"
          style={{ background: config.fg, border: '1px solid var(--toy-outline)' }}
        />
      </span>
      <span className="toy-font text-[10px] font-extrabold tracking-wider">{config.label}</span>
      <span className="text-[10px] font-medium opacity-80 truncate">{config.note}</span>
    </Link>
  );
}