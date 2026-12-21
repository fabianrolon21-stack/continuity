// ═══════════════════════════════════════════════
// AUDIO PLAYER (Package B — Audio Engine)
// Floating control widget for ambient music.
// Rendered in Layout so music continues across navigation.
// ═══════════════════════════════════════════════

import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { audioEngine, TRACKS } from '@/lib/ambiance/audioEngine';
import { Play, Pause, Volume2, VolumeX, Music } from 'lucide-react';
import { ambientAudioEngine } from '@/lib/environment/ambientAudioEngine';
import AmbientSoundMixer from '@/components/audio/AmbientSoundMixer';

export default function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState('piano');
  const [volume, setVolume] = useState(50);
  const [autoTone, setAutoTone] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [ambientSounds, setAmbientSounds] = useState([]);
  const [ambientVolume, setAmbientVolume] = useState(60);

  // Load saved preferences
  useEffect(() => {
    base44.auth.me().then(u => {
      const savedTrack = u?.audio_pack || 'piano';
      const savedVolume = u?.audio_volume ?? 50;
      const savedAutoTone = u?.auto_tone !== false;
      setCurrentTrack(savedTrack);
      setVolume(savedVolume);
      setAutoTone(savedAutoTone);
      audioEngine.setVolume(savedVolume / 100);
      audioEngine.setAutoTone(savedAutoTone);
      const savedAmbient = u?.ambient_sounds || [];
      const savedAmbientVolume = u?.ambient_volume ?? 60;
      setAmbientSounds(savedAmbient);
      setAmbientVolume(savedAmbientVolume);
      ambientAudioEngine.setVolume(savedAmbientVolume / 100);
      if (u?.accessibility_settings?.disable_ambient_audio !== true) {
        savedAmbient.forEach(s => ambientAudioEngine.play(s));
      }
    }).catch(() => {});
  }, []);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
    } else {
      audioEngine.play(currentTrack);
      setIsPlaying(true);
    }
  }, [isPlaying, currentTrack]);

  const handleTrackChange = useCallback(async (trackId) => {
    setCurrentTrack(trackId);
    try {
      await base44.auth.updateMe({ audio_pack: trackId });
    } catch (e) {}
    if (isPlaying) {
      audioEngine.play(trackId);
    }
  }, [isPlaying]);

  const handleVolumeChange = useCallback(async (v) => {
    setVolume(v);
    audioEngine.setVolume(v / 100);
    try {
      await base44.auth.updateMe({ audio_volume: v });
    } catch (e) {}
  }, []);

  const handleAutoToneToggle = useCallback(async () => {
    const newVal = !autoTone;
    setAutoTone(newVal);
    audioEngine.setAutoTone(newVal);
    try {
      await base44.auth.updateMe({ auto_tone: newVal });
    } catch (e) {}
    // If enabling auto-tone and playing, switch to period-appropriate track
    if (newVal && isPlaying) {
      const recommended = audioEngine.getTrackForCurrentPeriod();
      if (recommended !== currentTrack) {
        handleTrackChange(recommended);
      }
    }
  }, [autoTone, isPlaying, currentTrack, handleTrackChange]);

  const toggleAmbientSound = useCallback(async (soundId) => {
    if (ambientSounds.includes(soundId)) {
      ambientAudioEngine.stop(soundId);
      const updated = ambientSounds.filter(s => s !== soundId);
      setAmbientSounds(updated);
      try { await base44.auth.updateMe({ ambient_sounds: updated }); } catch (e) {}
    } else {
      ambientAudioEngine.play(soundId);
      const updated = [...ambientSounds, soundId];
      setAmbientSounds(updated);
      try { await base44.auth.updateMe({ ambient_sounds: updated }); } catch (e) {}
    }
  }, [ambientSounds]);

  const handleAmbientVolumeChange = useCallback(async (v) => {
    setAmbientVolume(v);
    ambientAudioEngine.setVolume(v / 100);
    try { await base44.auth.updateMe({ ambient_volume: v }); } catch (e) {}
  }, []);

  return (
    <div
      className="fixed z-50 top-3 right-[68px] lg:top-auto lg:right-4 lg:bottom-4 flex flex-col-reverse lg:flex-col items-end gap-2"
      style={{ marginTop: 'env(safe-area-inset-top)' }}
    >
      {expanded && (
        <div className="glass rounded-xl p-4 mb-2 w-64 space-y-3 animate-pulse-soft">
          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-gold" />
            <span className="text-xs font-medium text-gold">Ambient Soundtrack</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {Object.entries(TRACKS).map(([id, track]) => (
              <button
                key={id}
                onClick={() => handleTrackChange(id)}
                className={`text-[10px] px-2 py-2 rounded-lg text-center transition-all ${
                  currentTrack === id ? 'bg-secondary' : 'bg-secondary/30 text-muted-foreground'
                }`}
                style={currentTrack === id ? { borderColor: track.color, borderWidth: 1 } : {}}
              >
                <span style={currentTrack === id ? { color: track.color } : {}}>{track.label}</span>
              </button>
            ))}
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-[10px] text-muted-foreground">Volume</span>
              <span className="text-[10px] font-medium text-muted-foreground">{volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={e => handleVolumeChange(+e.target.value)}
              className="w-full"
              style={{ accentColor: 'hsl(42 63% 55%)' }}
            />
          </div>
          <button
            onClick={handleAutoToneToggle}
            className={`w-full text-[10px] px-2 py-1.5 rounded-lg transition-all ${autoTone ? 'bg-gold/15 text-gold' : 'bg-secondary/30 text-muted-foreground'}`}
          >
            Auto Tone: {autoTone ? 'On' : 'Off'}
          </button>

          <AmbientSoundMixer
            activeSounds={ambientSounds}
            ambientVolume={ambientVolume}
            onToggle={toggleAmbientSound}
            onVolumeChange={handleAmbientVolumeChange}
          />
        </div>
      )}
      <button
        onClick={() => setExpanded(!expanded)}
        aria-label={expanded ? 'Hide audio controls' : 'Show audio controls'}
        className="toy-press flex items-center gap-2 pl-1.5 pr-3 py-1.5 touch-target no-tap-highlight"
        style={{
          background: 'var(--toy-cream)',
          border: '3px solid var(--toy-outline)',
          borderRadius: 999,
          boxShadow: '0 5px 0 var(--toy-outline)',
        }}
      >
        <button
          onClick={(e) => { e.stopPropagation(); handlePlayPause(); }}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="w-9 h-9 rounded-full flex items-center justify-center toy-press"
          style={{ background: 'var(--toy-persimmon)', border: '2.5px solid var(--toy-outline)', boxShadow: '0 3px 0 var(--toy-outline)' }}
        >
          {isPlaying
            ? <Pause className="w-3.5 h-3.5" style={{ color: '#1E1626' }} strokeWidth={3} />
            : <Play className="w-3.5 h-3.5" style={{ color: '#1E1626' }} strokeWidth={3} />
          }
        </button>
        <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" className={isPlaying ? 'toy-bob' : ''}>
          <path d="M1 9c2-6 4 4 6-1s4 6 6 0 4 3 6-2" fill="none" stroke="#1E1626" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        <span className="toy-font text-[10px] font-extrabold" style={{ color: '#1E1626' }}>
          {isPlaying ? TRACKS[currentTrack]?.label : 'Music'}
        </span>
      </button>
    </div>
  );
}