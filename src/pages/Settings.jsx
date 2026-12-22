import {SleepSettings} from '@/components/linked/BrainBasement';
import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { getTokenBalance } from '@/lib/tokens';
import { PageHeader } from '@/components/MicroAnimations';
import { Switch } from '@/components/ui/switch';
import { Coins, Globe, Zap, Music, Info, Shield, Gauge, ExternalLink, Brain, CloudRain, Lock, Volume2 } from 'lucide-react';
import LocalFirstBadge from '@/components/privacy/LocalFirstBadge';
import ThemeShop from '@/components/ThemeShop';
import TokenShop from '@/components/TokenShop';
import AccessibilityEnhancer from '@/components/AccessibilityEnhancer';
import PerformanceModeSelector from '@/components/world/PerformanceModeSelector';
import LiteracyToolsPanel from '@/components/settings/LiteracyToolsPanel';
import AutonomyPanel from '@/components/settings/AutonomyPanel';
import AwarenessPanel from '@/components/settings/AwarenessPanel';
import ConnectorsPanel from '@/components/settings/ConnectorsPanel';
import { isToySoundEnabled, setToySoundEnabled } from '@/lib/toybox/sound';
import DeviceAccessPanel from '@/components/settings/DeviceAccessPanel';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'zh', label: '中文' },
  { code: 'ko', label: '한국어' },
  { code: 'ja', label: '日本語' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
];

const AUDIO_PACKS = [
  { id: '8bit', label: '8 Bit Classic', color: 'hsl(42 63% 55%)' },
  { id: 'piano', label: 'Piano Calm', color: 'hsl(199 56% 64%)' },
  { id: 'violin', label: 'Violin Warm', color: 'hsl(120 40% 58%)' },
  { id: 'jazz', label: 'Mysterious Jazz', color: 'hsl(265 41% 64%)' },
];

export default function Settings() {
  const [user, setUser] = useState(null);
  const [tokenBalance, setTokenBalance] = useState(0);
  const [language, setLanguage] = useState('en');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [audioPack, setAudioPack] = useState('piano');
  const [autoTone, setAutoTone] = useState(true);
  const [volume, setVolume] = useState(50);
  const [immuneEnabled, setImmuneEnabled] = useState(true);
  const [weatherPermission, setWeatherPermission] = useState(false);
  const [oracleEnabled, setOracleEnabled] = useState(false);
  const [oracleScience, setOracleScience] = useState(true);
  const [oracleNews, setOracleNews] = useState(true);
  const [oracleOpinion, setOracleOpinion] = useState(true);
  const [oracleModel, setOracleModel] = useState('generic');
  const [avoidedTopics, setAvoidedTopics] = useState([]);
  const [newTopic, setNewTopic] = useState('');
  const [loading, setLoading] = useState(true);
  const [toySound, setToySound] = useState(() => isToySoundEnabled());

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      setTokenBalance(u?.token_balance || 0);
      setLanguage(u?.language || 'en');
      setReduceMotion(u?.reduce_motion || false);
      setAudioPack(u?.audio_pack || 'piano');
      setAutoTone(u?.auto_tone !== false);
      setVolume(u?.audio_volume || 50);
      setImmuneEnabled(u?.immune_enabled !== false);
      setWeatherPermission(u?.weather_permission || false);
      const oracleSettings = u?.oracle_settings || {};
      setOracleEnabled(!!oracleSettings.enabled);
      setOracleScience(oracleSettings.query_science !== false);
      setOracleNews(oracleSettings.query_news !== false);
      setOracleOpinion(oracleSettings.query_opinion !== false);
      setOracleModel(oracleSettings.preferred_model || 'generic');
      setAvoidedTopics(u?.avoided_topics || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const updateSetting = async (key, value) => {
    try {
      await base44.auth.updateMe({ [key]: value });
      setUser(prev => ({ ...prev, [key]: value }));
    } catch (e) {}
  };

  const updateOracleSetting = async (field, value) => {
    const current = user?.oracle_settings || {};
    const updated = { ...current, [field]: value };
    await updateSetting('oracle_settings', updated);
  };

  const addAvoidedTopic = async () => {
    const topic = newTopic.trim().toLowerCase();
    if (!topic || avoidedTopics.includes(topic)) return;
    const updated = [...avoidedTopics, topic];
    setAvoidedTopics(updated);
    setNewTopic('');
    await updateSetting('avoided_topics', updated);
  };

  const removeAvoidedTopic = async (topic) => {
    const updated = avoidedTopics.filter(t => t !== topic);
    setAvoidedTopics(updated);
    await updateSetting('avoided_topics', updated);
  };

  const ORACLE_MODELS = [
    { key: 'generic', label: 'Default' },
    { key: 'deepseek', label: 'DeepSeek' },
    { key: 'gpt', label: 'GPT' },
    { key: 'claude', label: 'Claude' },
    { key: 'gemini', label: 'Gemini' },
  ];

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-muted/30 border-t-muted rounded-full animate-spin" /></div>;
  }

  const accent = 'hsl(268 8% 60%)';

  return (
    <div>
      <PageHeader title="Settings" subtitle="Personalize your experience" accent={accent} /><SleepSettings/>
      <div className="px-6 lg:px-10 pb-8 space-y-4">
        <div className="glass rounded-xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
            <Coins className="w-5 h-5 text-gold" />
          </div>
          <div>
            <p className="text-sm font-medium">Token Balance</p>
            <p className="text-2xl font-bold text-gold">{tokenBalance}</p>
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">Language</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => { setLanguage(lang.code); updateSetting('language', lang.code); }}
                className={`text-sm px-3 py-2 rounded-lg transition-all ${language === lang.code ? 'bg-secondary text-foreground' : 'bg-secondary/30 text-muted-foreground'}`}
              >
                {lang.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Full translations coming soon. English is currently active.</p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">Accessibility</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">Reduce Motion</p>
              <p className="text-xs text-muted-foreground">Minimize animations across the app</p>
            </div>
            <Switch checked={reduceMotion} onCheckedChange={v => { setReduceMotion(v); updateSetting('reduce_motion', v); }} />
          </div>
        </div>

        <div className="toy-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Volume2 className="w-4 h-4" style={{ color: 'var(--toy-persimmon)' }} />
            <h3 className="toy-font font-extrabold text-sm" style={{ color: 'var(--toy-cream)' }}>Toy sounds</h3>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm" style={{ color: 'var(--toy-cream)' }}>Pops, boops and whirrs</p>
              <p className="text-xs" style={{ color: 'var(--toy-ink-soft)' }}>Short synthesized feedback on taps. Nothing is downloaded or sent.</p>
            </div>
            <Switch checked={toySound} onCheckedChange={v => { setToySound(v); setToySoundEnabled(v); }} />
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">Protection</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">Threat Detection</p>
              <p className="text-xs text-muted-foreground">Detect phishing, spam, and sensitive data in messages</p>
            </div>
            <Switch checked={immuneEnabled} onCheckedChange={v => { setImmuneEnabled(v); updateSetting('immune_enabled', v); }} />
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CloudRain className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">Weather</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">Use Real Weather</p>
              <p className="text-xs text-muted-foreground">Use your local weather to influence the environment. Falls back to simulation if unavailable.</p>
            </div>
            <Switch checked={weatherPermission} onCheckedChange={async (v) => {
              if (v && navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  async (pos) => {
                    setWeatherPermission(true);
                    await updateSetting('weather_permission', true);
                    await updateSetting('weather_lat', pos.coords.latitude);
                    await updateSetting('weather_lon', pos.coords.longitude);
                  },
                  () => { setWeatherPermission(false); },
                  { timeout: 10000 }
                );
              } else {
                setWeatherPermission(false);
                updateSetting('weather_permission', false);
              }
            }} />
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <ExternalLink className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">External Oracle</h3>
          </div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm">Enable External AI Consultation</p>
              <p className="text-xs text-muted-foreground">Let Bison consult other AI models as untrusted oracles. All output is epistemically verified.</p>
            </div>
            <Switch checked={oracleEnabled} onCheckedChange={v => { setOracleEnabled(v); updateOracleSetting('enabled', v); }} />
          </div>
          {oracleEnabled && (
            <>
              <div className="space-y-2 mb-4 pl-1 border-l-2 border-secondary/50 ml-1 pl-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Science queries</p>
                  <Switch checked={oracleScience} onCheckedChange={v => { setOracleScience(v); updateOracleSetting('query_science', v); }} />
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">News / current events</p>
                  <Switch checked={oracleNews} onCheckedChange={v => { setOracleNews(v); updateOracleSetting('query_news', v); }} />
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Opinion / perspective</p>
                  <Switch checked={oracleOpinion} onCheckedChange={v => { setOracleOpinion(v); updateOracleSetting('query_opinion', v); }} />
                </div>
              </div>
              <div className="mb-2">
                <p className="text-xs text-muted-foreground mb-1">Preferred oracle model</p>
                <div className="flex flex-wrap gap-2">
                  {ORACLE_MODELS.map(m => (
                    <button
                      key={m.key}
                      onClick={() => { setOracleModel(m.key); updateOracleSetting('preferred_model', m.key); }}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all ${oracleModel === m.key ? 'bg-secondary text-foreground' : 'bg-secondary/30 text-muted-foreground'}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs text-muted-foreground/70 mt-2">⚠ External queries use integration credits. Personal data is stripped before sending. Oracle output is never treated as authoritative.</p>
            </>
          )}
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Music className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">Audio Tone</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            {AUDIO_PACKS.map(pack => (
              <button
                key={pack.id}
                onClick={() => { setAudioPack(pack.id); updateSetting('audio_pack', pack.id); }}
                className={`text-sm px-3 py-3 rounded-lg text-center transition-all ${audioPack === pack.id ? 'bg-secondary' : 'bg-secondary/30 text-muted-foreground'}`}
                style={audioPack === pack.id ? { borderColor: pack.color, borderWidth: 1 } : {}}
              >
                <p className="font-medium" style={audioPack === pack.id ? { color: pack.color } : {}}>{pack.label}</p>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm">Auto Tone</p>
              <p className="text-xs text-muted-foreground">Shifts by time of day</p>
            </div>
            <Switch checked={autoTone} onCheckedChange={v => { setAutoTone(v); updateSetting('auto_tone', v); }} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-xs text-muted-foreground">Volume</span>
              <span className="text-xs font-medium" style={{ color: accent }}>{volume}%</span>
            </div>
            <input type="range" min="0" max="100" value={volume} onChange={e => { const v = +e.target.value; setVolume(v); updateSetting('audio_volume', v); }} className="w-full accent-current" style={{ accentColor: accent }} />
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">Avoided Topics</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">Topics Bison will avoid bringing up unprompted. You control this list — Bison never secretly infers topics to avoid.</p>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newTopic}
              onChange={e => setNewTopic(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addAvoidedTopic(); }}
              placeholder="e.g. politics, religion..."
              className="flex-1 bg-secondary/30 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold/40"
              style={{ color: 'hsl(40 20% 92%)' }}
            />
            <button
              onClick={addAvoidedTopic}
              disabled={!newTopic.trim()}
              className="px-4 py-2 rounded-lg bg-secondary text-sm font-medium disabled:opacity-30 transition-opacity"
            >
              Add
            </button>
          </div>
          {avoidedTopics.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {avoidedTopics.map(topic => (
                <span key={topic} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-secondary/50">
                  {topic}
                  <button onClick={() => removeAvoidedTopic(topic)} className="text-muted-foreground hover:text-destructive ml-0.5">×</button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground/60">No avoided topics set.</p>
          )}
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Lock className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">Data Sovereignty</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">The external communication firewall, consent categories, and a full record of every outbound request.</p>
          <LocalFirstBadge />
        </div>

        <ConnectorsPanel />

        <DeviceAccessPanel />

        <LiteracyToolsPanel />

        <AutonomyPanel />

        <AwarenessPanel />

        <ThemeShop />

        <TokenShop />

        <AccessibilityEnhancer />

        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4" style={{ color: accent }} />
              <h3 className="font-heading font-semibold text-sm">World Performance</h3>
            </div>
            <PerformanceModeSelector />
          </div>
          <p className="text-xs text-muted-foreground">Controls animation density, particles, and visual effects for the living world.</p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4" style={{ color: accent }} />
            <h3 className="font-heading font-semibold text-sm">About Continuity</h3>
          </div>
          <p className="text-xs text-muted-foreground">A private identity engine, philosophical mirror, and long-term continuity system with a living companion — The Bison.</p>
          <p className="text-xs text-muted-foreground mt-2">All private data is scoped to your account. Community features are opt-in and use only your profile fields — never your private logs.</p>
        </div>
      </div>
    </div>
  );
}