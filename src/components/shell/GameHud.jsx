import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Globe, ShieldAlert, Settings, Music2, HelpCircle } from 'lucide-react';
import { loadPolicy, connectivityState } from '@/lib/bison/privacy/firewallPolicy';
import ToySheet from '@/components/toybox/ToySheet';
import { BisonWordmark } from '@/components/brand/BisonLogo';
import MusicSheet from '@/components/shell/MusicSheet';
import { toyFeedback } from '@/lib/toybox/sound';

const MODES = {
  LOCAL: { Icon: Lock, tone: 'var(--toy-spring)', fg: '#12200F', label: 'LOCAL', note: 'Optional channels closed. Account and app sync are separate.' },
  ONLINE: { Icon: Globe, tone: 'var(--toy-gold)', fg: '#1E1626', label: 'ONLINE', note: 'Some channels open' },
  LOCKDOWN: { Icon: ShieldAlert, tone: 'var(--toy-lucky)', fg: '#FBF3E2', label: 'LOCKDOWN', note: 'Optional channels locked. Account and app sync are separate.' },
};

// One docked game HUD: privacy sticker, music toy, tutorial, settings.
export default function GameHud() {
  const [privacy, setPrivacy] = useState({ mode: 'LOCAL', open: [] });
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);

  useEffect(() => {
    const refresh=()=>loadPolicy().then(p=>setPrivacy(connectivityState(p))).catch(()=>{});
    refresh();
    window.addEventListener('continuity:policy',refresh);
    return ()=>window.removeEventListener('continuity:policy',refresh);
  }, []);

  const conf = MODES[privacy.mode] || MODES.LOCAL;
  const { Icon } = conf;

  const knob = {
    background: 'var(--toy-cream)',
    border: '3px solid var(--toy-outline)',
    boxShadow: '0 4px 0 var(--toy-outline)',
  };

  return (
    <>
      <header
        className="clarity-head fixed top-0 inset-x-0 z-[60]"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          background: 'var(--toy-ink)',
          borderBottom: '3px solid var(--toy-outline)',
          boxShadow: '0 4px 0 rgba(10,6,16,0.45)',
        }}
      >
        <div className="h-[58px] px-3 flex items-center justify-between gap-2">
          <Link to="/for-you" onClick={() => toyFeedback('pop')} className="min-w-0 no-tap-highlight">
            <BisonWordmark size={34} />
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => { toyFeedback('boop'); setPrivacyOpen(true); }}
              aria-label={`Privacy: ${conf.label}`}
              className="toy-press w-9 h-9 flex items-center justify-center no-tap-highlight"
              style={{ background: conf.tone, color: conf.fg, border: '2.5px solid var(--toy-outline)', borderRadius: 999, boxShadow: '0 3px 0 var(--toy-outline)' }}
            >
              <span className="relative flex items-center justify-center">
                <span className="badge-mode">{conf.label}</span><Icon className="w-3.5 h-3.5" strokeWidth={2.8} />
                <span className="toy-blink absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full" style={{ background: conf.fg, border: '1px solid var(--toy-outline)' }} />
              </span>
            </button>
            <button
              type="button"
              onClick={() => { toyFeedback('pop'); setMusicOpen(true); }}
              aria-label="Music and sound"
              className="toy-press w-9 h-9 flex items-center justify-center no-tap-highlight"
              style={{ ...knob, borderRadius: 11 }}
            >
              <Music2 className="w-4 h-4 toy-wobble" style={{ color: '#1E1626' }} strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => { toyFeedback('chime'); window.dispatchEvent(new CustomEvent('bison:how-to-play')); }}
              aria-label="How to use Bison"
              className="toy-press w-9 h-9 flex items-center justify-center no-tap-highlight"
              style={{ ...knob, borderRadius: 999 }}
            >
              <HelpCircle className="w-4 h-4" style={{ color: '#1E1626' }} strokeWidth={2.8} />
            </button>
            <Link
              to="/settings"
              onClick={() => toyFeedback('pop')}
              aria-label="Settings"
              className="toy-press w-9 h-9 flex items-center justify-center no-tap-highlight"
              style={{ ...knob, borderRadius: 11 }}
            >
              <Settings className="w-[17px] h-[17px] toy-wobble" style={{ color: '#1E1626' }} strokeWidth={2.6} />
            </Link>
          </div>
        </div>
      </header>

      <ToySheet open={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Privacy" subtitle={conf.note}>
        <div className="space-y-2 pb-2">
          <div className="toy-card p-3">
            <p className="toy-font text-[13px] font-extrabold" style={{ color: 'var(--toy-cream)' }}>{conf.label} mode</p>
            <p className="text-[11px] mt-1" style={{ color: 'var(--toy-ink-soft)' }}>{conf.note}</p>
            {privacy.open?.length > 0 && (
              <p className="text-[11px] mt-1" style={{ color: 'var(--toy-gold)' }}>
                Open channels: {privacy.open.map(c => c.label).join(' · ')}
              </p>
            )}
          </div>
          <Link
            to="/privacy"
            onClick={() => setPrivacyOpen(false)}
            className="toy-press min-h-[44px] flex items-center justify-center toy-font text-[12px] font-extrabold no-tap-highlight"
            style={{ background: 'var(--toy-cream)', color: '#1E1626', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 4px 0 var(--toy-outline)' }}
          >
            Open the privacy firewall
          </Link>
        </div>
      </ToySheet>

      <ToySheet open={musicOpen} onClose={() => setMusicOpen(false)} title="Music & sound" subtitle="Docked, never in the way">
        <MusicSheet />
      </ToySheet>
    </>
  );
}