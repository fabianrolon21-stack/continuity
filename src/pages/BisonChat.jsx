import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { processInteraction, createMemoryFromMessage } from '@/lib/bison/pipeline';
import { calculateTrustScore, createTrustEvent, TRUST_EVENTS } from '@/lib/bison/trustScoreCalculator';

import { emit } from '@/lib/events/eventBus';
import { EmptyState } from '@/components/MicroAnimations';
import DendriticScanCard from '@/components/chat/DendriticScanCard';
import VoiceInputButton from '@/components/device/VoiceInputButton';
import PermissionNotice from '@/components/device/PermissionNotice';
import Stamp from '@/components/toybox/Stamp';
import ToolkitSheet from '@/components/bison/ToolkitSheet';
import { TOOL_FAILURE } from '@/lib/toybox/ink';
import { toyFeedback } from '@/lib/toybox/sound';
import { Send, Brain, Repeat, Bookmark, Sparkles, Loader2, Zap, Droplet, Heart, ShieldAlert, Lightbulb, ExternalLink, PauseCircle, Wrench } from 'lucide-react';

const MODE_COLORS = {
  REFLECT: 'hsl(265 41% 64%)',
  STABILIZE: 'hsl(199 56% 64%)',
  EXPLORE: 'hsl(120 40% 58%)',
  AFFIRM: 'hsl(21 73% 69%)',
  CLARIFY: 'hsl(48 67% 74%)',
  GROUND: 'hsl(0 70% 55%)',
};

export default function BisonChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set());
  const [user, setUser] = useState(null);
  const [needsState, setNeedsState] = useState(null);
  const [backupReminder, setBackupReminder] = useState(false);
  const [threatNotification, setThreatNotification] = useState(null);
  const [voiceNotice, setVoiceNotice] = useState(null);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u?.companion_state) {
        setNeedsState({
          hunger: u.companion_state.hunger ?? 80,
          hydration: u.companion_state.hydration ?? 80,
          energy: u.companion_state.energy ?? 80,
        });
      }
    }).catch(() => {});
    base44.entities.BisonMessage.list('-created_date', 50).then(msgs => {
      setMessages((msgs || []).reverse());
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, processing]);

  const handleSend = async (override) => {
    const text = (typeof override === 'string' ? override : input).trim();
    if (!text || processing) return;
    if (typeof override !== 'string') setInput('');
    setProcessing(true);
    emit('BISON_CARE_ACTION', { action: 'talk' }, 'BisonChat');

    const recentHistory = messages.slice(-10).map(m => ({ role: m.role, text: m.text, intent: m.intent, domain: m.domain }));

    const userMsg = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);

    try {
      await base44.entities.BisonMessage.create({ role: 'user', text });
    } catch (e) {}

    try {
      const result = await processInteraction(text, recentHistory, { isDeveloper: user?.role === 'admin' });

      if (result.needsState) setNeedsState(result.needsState);
      if (result.trustScoreEvent) {
        try {
          const cu = await base44.auth.me();
          const tsState = cu?.trust_score_state || { score: 100, breakdown: [], sessionStart: new Date().toISOString() };
          const updated = calculateTrustScore(tsState, result.trustScoreEvent);
          await base44.auth.updateMe({ trust_score_state: updated });
        } catch (e) {}
      }
      if (result.threats && result.threats.length > 0) {
        setThreatNotification(result.threats[0]);
      }
      if (result.triggerUI === 'show_backup_reminder') {
        setBackupReminder(true);
        try {
          const u = await base44.auth.me();
          const cs = u?.companion_state || {};
          cs.lastBackupReminder = new Date().toISOString();
          await base44.auth.updateMe({ companion_state: cs });
        } catch (e) {}
      }

      const bisonMsg = {
        role: 'bison',
        text: result.text,
        mode: result.mode,
        is_garden_candidate: result.isGardenCandidate,
        has_insight: !!result.insightContext?.detected,
        intent: result.state?.intent,
        domain: result.state?.domain,
        emotional_tone: result.state?.emotionalTone,
        recurrence_detected: result.recurrence?.detected,
        oracle_consulted: !!result.oracleConsultation,
        oracle_model: result.oracleConsultation?.consultationLog?.message
          ? (() => { try { return JSON.parse(result.oracleConsultation.consultationLog.message).model; } catch (e) { return null; } })()
          : null,
        breaker_tripped: !!result.emotionalStateSnapshot?.breakerTripped,
        dendritic_scan: result.dendriticScan || null,
      };
      setMessages(prev => [...prev, bisonMsg]);

      try {
        await base44.entities.BisonMessage.create({
          role: 'bison',
          text: result.text,
          mode: result.mode,
          is_garden_candidate: result.isGardenCandidate,
          intent: result.state?.intent,
          domain: result.state?.domain,
          emotional_tone: result.state?.emotionalTone,
          recurrence_detected: result.recurrence?.detected,
        });
      } catch (e) {}
    } catch (e) {
      console.error('[Bison Pipeline Error]', e);
      setMessages(prev => [...prev, {
        role: 'bison',
        text: TOOL_FAILURE.line,
        mode: 'GROUND',
        failed: true,
        retryText: text,
        caption: TOOL_FAILURE.caption,
      }]);
    }
    setProcessing(false);
  };

  const handleRemember = async (msg, index) => {
    if (savedIds.has(index)) return;
    try {
      const memory = createMemoryFromMessage(msg.text);
      await base44.entities.SavedMemory.create({ ...memory, source: 'bison_conversation' });
      try {
        const cu = await base44.auth.me();
        const tsState = cu?.trust_score_state || { score: 100, breakdown: [], sessionStart: new Date().toISOString() };
        const updated = calculateTrustScore(tsState, createTrustEvent(TRUST_EVENTS.MEMORY_CONFIRMED));
        await base44.auth.updateMe({ trust_score_state: updated });
      } catch (e) {}
      setSavedIds(prev => new Set([...prev, index]));
    } catch (e) {}
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col -mb-32 lg:-mb-0 h-[calc(100dvh-58px-env(safe-area-inset-top))] lg:h-[calc(100vh-58px)]">
      <div className="px-4 lg:px-10 pt-2 pb-2 flex items-center gap-3">
        <div
          className={`shrink-0 w-12 h-12 flex items-center justify-center ${processing ? 'toy-wobble' : 'toy-breathe'}`}
          style={{ background: 'var(--toy-spring)', border: '3px solid var(--toy-outline)', borderRadius: 16, boxShadow: '0 3px 0 var(--toy-outline)' }}
          aria-hidden="true"
        >
          <svg width="30" height="26" viewBox="0 0 30 26">
            <path d="M4 8c0-3 3-5 5-5M26 8c0-3-3-5-5-5" stroke="#0A0610" strokeWidth="3" fill="none" strokeLinecap="round" />
            <ellipse cx="15" cy="15" rx="11" ry="9" fill="#FBF3E2" stroke="#0A0610" strokeWidth="3" />
            <circle cx="11" cy="14" r="1.6" fill="#0A0610" />
            <circle cx="19" cy="14" r="1.6" fill="#0A0610" />
            <path d="M12 18.5h6" stroke="#0A0610" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="toy-font text-[16px] font-extrabold leading-none" style={{ color: 'var(--toy-cream)' }}>Bison</p>
          <p className="text-[11px] mt-1 truncate" style={{ color: 'var(--toy-ink-soft)' }}>
            {processing ? 'thinking, hold on' : 'awake and slightly smug'}
          </p>
        </div>
        <Link className="toy-font text-sm font-bold px-3 py-2 rounded-xl" style={{background:'var(--toy-spring)',color:'var(--toy-outline)'}} to="/bison-studio">Studio</Link>
        <Stamp state={processing ? 'buffering' : 'lockedIn'} compact />
      </div>

      <div className="flex-1 overflow-y-auto px-4 lg:px-10 pb-4 space-y-4">
        {messages.length === 0 && (
          <EmptyState
            icon={Brain}
            title="Bison is here"
            subtitle="Share what's on your mind. Bison listens, reflects, and walks alongside you."
          />
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] ${msg.role === 'user' ? '' : 'w-full'}`}>
              {msg.caption && (
                <p className="toy-font text-[10px] tracking-wide mb-1 opacity-70" style={{ color: 'var(--toy-cream)' }}>
                  {msg.caption}
                </p>
              )}
              <div className={`toy-bubble ${msg.role === 'user' ? 'toy-bubble-user' : ''} px-4 py-3`}>
                <p className="text-[13px] leading-relaxed whitespace-pre-wrap" style={{ color: '#1E1626' }}>{msg.text}</p>
                {msg.role === 'bison' && msg.mode && (
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: `${MODE_COLORS[msg.mode]}20`, color: MODE_COLORS[msg.mode] }}
                    >
                      {msg.mode}
                    </span>
                    {msg.recurrence_detected && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-accent/15 text-purple-accent flex items-center gap-1">
                        <Repeat className="w-2.5 h-2.5" /> recurring
                      </span>
                    )}
                    {msg.is_garden_candidate && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-leaf/15 text-leaf flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" /> garden
                      </span>
                    )}
                    {msg.has_insight && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-starlight/15 text-starlight flex items-center gap-1">
                        <Lightbulb className="w-2.5 h-2.5" /> insight
                      </span>
                    )}
                    {msg.oracle_consulted && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-accent/15 text-sky-accent flex items-center gap-1">
                        <ExternalLink className="w-2.5 h-2.5" /> oracle{msg.oracle_model ? `: ${msg.oracle_model}` : ''}
                      </span>
                    )}
                    {msg.breaker_tripped && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-destructive/15 text-destructive flex items-center gap-1">
                        <PauseCircle className="w-2.5 h-2.5" /> overloaded
                      </span>
                    )}
                  </div>
                )}
              </div>
              {msg.failed && (
                <button
                  onClick={() => handleSend(msg.retryText)}
                  disabled={processing}
                  className="toy-capsule toy-press mt-3 min-h-[44px] px-4 text-[11px] disabled:opacity-40"
                >
                  ↻ {TOOL_FAILURE.retry}
                </button>
              )}
              {msg.role === 'bison' && msg.dendritic_scan && (
                <DendriticScanCard scan={msg.dendritic_scan} />
              )}
              {msg.role === 'user' && (
                <button
                  onClick={() => handleRemember(msg, i)}
                  disabled={savedIds.has(i)}
                  className={`text-[10px] mt-1 ml-2 flex items-center gap-1 transition-colors ${
                    savedIds.has(i) ? 'text-leaf' : 'text-muted-foreground hover:text-gold'
                  }`}
                >
                  <Bookmark className="w-3 h-3" />
                  {savedIds.has(i) ? 'Remembered' : 'Remember this'}
                </button>
              )}
            </div>
          </div>
        ))}
        {processing && (
          <div className="flex justify-start">
            <div className="glass rounded-2xl px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-gold animate-spin" />
              <span className="text-sm text-muted-foreground">Bison is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 lg:px-10 pt-2 pb-[calc(var(--nav-height)+12px)] lg:pb-6">
        {threatNotification && (
          <div className="mb-2 glass rounded-xl px-4 py-2 flex items-center justify-between text-xs border border-peach/30">
            <span className="flex items-center gap-2 text-peach">
              <ShieldAlert className="w-3.5 h-3.5" />
              Possible {threatNotification.category.toLowerCase().replace(/_/g, ' ')} detected in your message. Be cautious.
            </span>
            <button onClick={() => setThreatNotification(null)} className="text-muted-foreground hover:text-foreground ml-2 shrink-0">Dismiss</button>
          </div>
        )}
        {backupReminder && (
          <div className="mb-2 glass rounded-xl px-4 py-2 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">It's been a while since your last backup. Consider exporting your Continuity Archive.</span>
            <button onClick={() => setBackupReminder(false)} className="text-gold hover:underline ml-2 shrink-0">Dismiss</button>
          </div>
        )}
        {needsState && (
          <div className="mb-2 flex items-center gap-1.5">
            {[
              { Icon: Zap, value: needsState.energy, color: 'var(--toy-gold)', label: 'energy' },
              { Icon: Droplet, value: needsState.hydration, color: 'var(--toy-cyan)', label: 'hydration' },
              { Icon: Heart, value: needsState.hunger, color: 'var(--toy-persimmon)', label: 'fullness' },
            ].map(({ Icon, value, color, label }) => (
              <span key={label} className="toy-pip flex items-center gap-1 px-2 py-1" aria-label={`${label} ${Math.round(value)}`}>
                <Icon className="w-3 h-3" style={{ color }} />
                <span className="toy-font text-[10px] font-bold tabular-nums" style={{ color: 'var(--toy-cream)' }}>
                  {Math.round(value)}
                </span>
              </span>
            ))}
          </div>
        )}
        {voiceNotice && (
          <div className="mb-2">
            <PermissionNotice message={voiceNotice} onDismiss={() => setVoiceNotice(null)} />
          </div>
        )}
        <div className="mb-2 flex gap-2 overflow-x-auto scrollbar-hide">
          {[
            { label: '摸鱼中 — just checking in', text: 'Just checking in. Today was… a day.' },
            { label: '大脑宕机 — brain fried', text: 'My brain is fried. I cannot think straight.' },
            { label: '稳住 — locked in', text: 'I need to lock in on one thing today.' },
          ].map(chip => (
            <button
              key={chip.label}
              onClick={() => { toyFeedback('boop'); setInput(chip.text); }}
              className="toy-capsule toy-press shrink-0 whitespace-nowrap min-h-[44px] px-3 text-[11px]"
            >
              {chip.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-end">
          <button
            type="button"
            onClick={() => { toyFeedback('boop'); setToolkitOpen(true); }}
            aria-label="Bison's tools"
            className="toy-press w-12 h-12 shrink-0 flex items-center justify-center no-tap-highlight"
            style={{ background: 'var(--toy-cream)', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 4px 0 var(--toy-outline)' }}
          >
            <Wrench className="w-4 h-4" style={{ color: '#1E1626' }} strokeWidth={2.8} />
          </button>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Share what's on your mind..."
            rows={1}
            className="flex-1 px-4 py-3 text-base resize-none focus:outline-none min-h-[48px] max-h-32"
            style={{ background: 'var(--toy-cream)', color: '#1E1626', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: 'inset 0 2px 0 rgba(10,6,16,0.14)' }}
          />
          <VoiceInputButton
            disabled={processing}
            onTranscript={(text) => setInput(prev => (prev.trim() ? `${prev.trim()} ${text}` : text))}
            onNotice={setVoiceNotice}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || processing}
            className="toy-press w-12 h-12 flex items-center justify-center disabled:opacity-40 shrink-0 no-tap-highlight"
            style={{ background: 'var(--toy-persimmon)', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 4px 0 var(--toy-outline)' }}
          >
            <Send className="w-4 h-4" style={{ color: '#1E1626' }} strokeWidth={3} />
          </button>
        </div>
      </div>
      <ToolkitSheet open={toolkitOpen} onClose={() => setToolkitOpen(false)} />
    </div>
  );
}