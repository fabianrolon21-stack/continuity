import {useAuth} from '@/lib/AuthContext';
import {queryClientInstance} from '@/lib/query-client';
import {ownQuery,ownedRows} from '@/lib/bison/link/records';
import {parseCommand,answerCommand} from '@/lib/bison/link/commands';
import {interact} from '@/lib/bison/face/faceEngine';
import {readCached} from '@/lib/bison/privacy/firewallPolicy';
import {useConnected} from '@/components/linked/OwnList';
import {Level,Mascot,useNeeds} from '@/components/linked/Companion';
import Results from '@/components/linked/Results';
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
  const {user}=useAuth();
  const online=useConnected();
  const needsState=useNeeds();
  const [problem,warn]=useState('');
  const [look,setLook]=useState('');
  const last=useRef(null), task=useRef(null), scroll=useRef(null), inputRef=useRef(null);
  const [attempt,refresh]=useState(0);
  const historyLoaded=useRef(false);
  const [local,setLocal]=useState(false);
  const [backupReminder, setBackupReminder] = useState(false);
  const [threatNotification, setThreatNotification] = useState(null);
  const [voiceNotice, setVoiceNotice] = useState(null);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(()=>{
    if(!user?.id||historyLoaded.current){setLoading(false);return}
    let active=true;
    setLoading(true);
    ownedRows(user.id,'BisonMessage').then(list=>{
      if(!active)return;
      setMessages(prev=>[...list.slice(0,50).reverse(),...prev]);
      historyLoaded.current=true;warn('');
    }).catch(()=>{if(active)warn('Earlier chats unavailable.')})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[user?.id,online,attempt]);
  useEffect(()=>()=>{task.current?.abort()},[]);
  useEffect(()=>{
    const el=scroll.current;
    if(el)el.scrollTop=el.scrollHeight;
  },[messages,processing]);
  const saveChat=async data=>{
    try{
      await base44.entities.BisonMessage.create(data);
      queryClientInstance.invalidateQueries({queryKey:ownQuery(user?.id,'BisonMessage').queryKey});
    }catch{warn('Chat history couldn’t sync.')}
  };
  function stopSearch(){
    task.current?.abort();task.current=null;setProcessing(false);setLook('');
  }

  const handleSend = async (override) => {
    const text = (typeof override === 'string' ? override : input).trim();
    if (!text || processing) return;
    if (typeof override !== 'string') setInput('');
    setProcessing(true);
    emit('BISON_CARE_ACTION', { action: 'talk' }, 'BisonChat');

    const cmd=parseCommand(text,last.current);
    last.current=cmd?.tables?cmd:null;
    if(cmd || !online || local || readCached().lockdown || !user?.id){
      const controller=new AbortController();task.current=controller;
      setMessages(prev=>[...prev,{role:'user',text,localOnly:true}]);
      setLook(cmd?.web?'Checking the public web…':cmd?.tables?'Searching your entries…':'Using local tools…');
      try{
        let answer;
        if(cmd?.web && local)answer={text:'Local replies are on. Switch to Connected to use web search.'};
        else if(cmd)answer=await answerCommand(user?.id,cmd,controller.signal);
        else answer={text:'Local tools are on. Try “search my reflections”, “stats”, “feed Bison” or a calculation. For general chat, sign in and use connected mode when online.',links:[{label:'Open Bison Studio',to:'/bison-studio'}]};
        if(!controller.signal.aborted){
          if(!cmd?.care)void interact('talk');
          setMessages(prev=>[...prev,{role:'bison',text:answer.text,answer,localOnly:true,caption:answer.caption||'Local · This conversation only'}]);
        }
      }catch{
        if(!controller.signal.aborted)setMessages(prev=>[...prev,{role:'bison',text:'I couldn’t complete that search. Try another phrase or check your connection.',localOnly:true}]);
      }finally{if(task.current===controller)stopSearch()}
      return;
    }
    const recentHistory = messages.filter(m=>!m.localOnly).slice(-10).map(m => ({ role: m.role, text: m.text, intent: m.intent, domain: m.domain }));

    const userMsg = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);

    const firstSave=saveChat({role:'user',text});

    try {
      const result = await processInteraction(text, recentHistory, { isDeveloper: user?.role === 'admin' });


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
        await firstSave;
        await saveChat({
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

  return (
    <div className="linked-chat">
      <header>
        <button aria-label="Pet Bison" onClick={()=>handleSend('pet bison')}><Mascot busy={processing} size={50}/></button>
        <div className="min-w-0 flex-1">
          <div className="link-top"><strong>Bison</strong>
          <button aria-label="Toggle local replies" aria-pressed={local||!online} onClick={()=>setLocal(!local)}>{!online?'Offline':local?'Local replies':'Connected'}</button></div>
          <Level/>
        </div>
        <Link className="link-action" to="/bison-studio">Studio</Link>
      </header>
      {loading&&<div role="status" className="link-status">Loading earlier chats…</div>}
      {problem&&<div role="status" className="link-status">{problem} {!historyLoaded.current&&<button onClick={()=>refresh(i=>i+1)}>Retry</button>}</div>}
      <div ref={scroll} role="log" className="min-h-0 flex-1 overflow-y-auto px-4 lg:px-10 pb-4 space-y-4">
        {messages.length === 0 && (
          <EmptyState
            icon={Brain}
            title="Bison is here"
            subtitle="Try ‘search the mirror’ or ‘search my reflections about work’. You can also ask me to play ball."
          />
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`link-message flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] ${msg.role === 'user' ? '' : 'w-full'}`}>
              {msg.caption && !msg.answer?.caption && (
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
                      style={{ border:'2px solid '+(MODE_COLORS[msg.mode]||'#574a68'),color:'#251a34' }}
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
              {msg.localOnly && msg.answer && <Results data={msg.answer} send={handleSend}/> }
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
              {msg.role === 'user' && !msg.localOnly && (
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
              <span className="text-sm text-muted-foreground">{look||'Bison is thinking…'}</span>
              {look&&<button className="link-action" onClick={stopSearch}>Stop</button>}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="link-compose">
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
          <div className="link-needs mb-2 flex items-center gap-1.5">
            {[
              { Icon: Zap, value: needsState.energy, color: 'var(--toy-gold)', label: 'energy' },
              { Icon: Droplet, value: needsState.hydration, color: 'var(--toy-cyan)', label: 'hydration' },
              { Icon: Heart, value: needsState.hunger, color: 'var(--toy-persimmon)', label: 'fullness' },
            ].map(({ Icon, value, color, label }) => (
              <span key={label} className="toy-pip flex items-center gap-1 px-2 py-1" aria-label={`${label} ${Math.round(value)}`}>
                <Icon className="w-3 h-3" style={{ color }} />
                <span className="toy-font text-[10px] font-bold tabular-nums" style={{ color: 'var(--toy-cream)' }}>
                  {label} {Math.round(value)}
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
            ['Mirror','Search the mirror'],['Reflections','Search my reflections'],['Check-ins','Show my check-ins'],
            ['Web','web '],['Feed','Feed Bison'],['Play ball','Play ball'],['Water','Drink water'],['Rest','Take a nap'],['More','tools']
          ].map(([label,cmd])=>(
            <button key={label} disabled={processing} className="link-chip" onClick={()=>{
              toyFeedback('boop');
              if(label==='Web'){setInput(cmd);inputRef.current?.focus()}
              else handleSend(cmd);
            }}>{label}</button>
          ))}
          <Link className="link-chip" to="/work">Follow a topic</Link>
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
          <textarea ref={inputRef} aria-label="Message Bison" maxLength={4000}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode!==229) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Share what's on your mind..."
            rows={1}
            className="min-w-0 flex-1 px-3 py-3 text-base resize-none focus:outline-none min-h-[48px] max-h-32"
            style={{ background: 'var(--toy-cream)', color: '#1E1626', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: 'inset 0 2px 0 rgba(10,6,16,0.14)' }}
          />
          <VoiceInputButton
            disabled={processing}
            onTranscript={(text) => setInput(prev => (prev.trim() ? `${prev.trim()} ${text}` : text))}
            onNotice={setVoiceNotice}
          />
          <button
            aria-label="Send" onClick={handleSend}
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