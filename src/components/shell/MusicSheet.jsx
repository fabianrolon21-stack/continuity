import { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { audioEngine, TRACKS } from '@/lib/ambiance/audioEngine';
import { ambientAudioEngine } from '@/lib/environment/ambientAudioEngine';
import AmbientSoundMixer from '@/components/audio/AmbientSoundMixer';
import { isToySoundEnabled, setToySoundEnabled, toyFeedback } from '@/lib/toybox/sound';
import { Play, Pause } from 'lucide-react';

// The docked music toy: soundtrack, ambience, volume, SFX mute.
export default function MusicSheet() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState('piano');
  const [volume, setVolume] = useState(50);
  const [ambientSounds, setAmbientSounds] = useState([]);
  const [ambientVolume, setAmbientVolume] = useState(60);
  const [sfx, setSfx] = useState(() => isToySoundEnabled());

  useEffect(() => {
    base44.auth.me().then(u => {
      const track = u?.audio_pack || 'piano';
      const vol = u?.audio_volume ?? 50;
      setCurrentTrack(track);
      setVolume(vol);
      audioEngine.setVolume(vol / 100);
      const savedAmbient = u?.ambient_sounds || [];
      const savedAmbientVolume = u?.ambient_volume ?? 60;
      setAmbientSounds(savedAmbient);
      setAmbientVolume(savedAmbientVolume);
      ambientAudioEngine.setVolume(savedAmbientVolume / 100);
    }).catch(() => {});
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
    } else {
      audioEngine.play(currentTrack);
      setIsPlaying(true);
    }
    toyFeedback('pop');
  }, [isPlaying, currentTrack]);

  const changeTrack = useCallback(async (id) => {
    setCurrentTrack(id);
    toyFeedback('boop');
    if (isPlaying) audioEngine.play(id);
    try { await base44.auth.updateMe({ audio_pack: id }); } catch (e) {}
  }, [isPlaying]);

  const changeVolume = useCallback(async (v) => {
    setVolume(v);
    audioEngine.setVolume(v / 100);
    try { await base44.auth.updateMe({ audio_volume: v }); } catch (e) {}
  }, []);

  const toggleAmbient = useCallback(async (soundId) => {
    const active = ambientSounds.includes(soundId);
    if (active) ambientAudioEngine.stop(soundId); else ambientAudioEngine.play(soundId);
    const next = active ? ambientSounds.filter(s => s !== soundId) : [...ambientSounds, soundId];
    setAmbientSounds(next);
    try { await base44.auth.updateMe({ ambient_sounds: next }); } catch (e) {}
  }, [ambientSounds]);

  const changeAmbientVolume = useCallback(async (v) => {
    setAmbientVolume(v);
    ambientAudioEngine.setVolume(v / 100);
    try { await base44.auth.updateMe({ ambient_volume: v }); } catch (e) {}
  }, []);

  const toggleSfx = () => {
    const next = !sfx;
    setSfx(next);
    setToySoundEnabled(next);
    if (next) toyFeedback('chime');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
          className="toy-press w-12 h-12 shrink-0 flex items-center justify-center no-tap-highlight"
          style={{ background: 'var(--toy-persimmon)', border: '3px solid var(--toy-outline)', borderRadius: 999, boxShadow: '0 4px 0 var(--toy-outline)' }}
        >
          {isPlaying
            ? <Pause className="w-4 h-4" style={{ color: '#1E1626' }} strokeWidth={3} />
            : <Play className="w-4 h-4" style={{ color: '#1E1626' }} strokeWidth={3} />}
        </button>
        <div className="flex-1 flex items-end gap-0.5 h-8" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <span
              key={i}
              className={isPlaying ? 'toy-bob' : ''}
              style={{
                width: 5,
                height: isPlaying ? 10 + ((i * 7) % 18) : 6,
                background: 'var(--toy-spring)',
                border: '2px solid var(--toy-outline)',
                borderRadius: 3,
                animationDelay: `${i * 90}ms`,
                transition: 'height 240ms ease',
              }}
            />
          ))}
          <span className="toy-font text-[11px] font-bold ml-2" style={{ color: 'var(--toy-cream)' }}>
            {isPlaying ? TRACKS[currentTrack]?.label : 'Silent'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {Object.entries(TRACKS).map(([id, track]) => (
          <button
            key={id}
            type="button"
            onClick={() => changeTrack(id)}
            className="toy-press min-h-[44px] toy-font text-[11px] font-bold no-tap-highlight"
            style={{
              background: currentTrack === id ? 'var(--toy-cream)' : 'var(--toy-panel-hi)',
              color: currentTrack === id ? '#1E1626' : 'var(--toy-ink-soft)',
              border: '2.5px solid var(--toy-outline)',
              borderRadius: 12,
              boxShadow: '0 3px 0 var(--toy-outline)',
            }}
          >
            {track.label}
          </button>
        ))}
      </div>

      <div>
        <div className="flex justify-between text-[10px] mb-1" style={{ color: 'var(--toy-ink-soft)' }}>
          <span>Volume</span><span>{volume}%</span>
        </div>
        <input
          type="range" min="0" max="100" value={volume}
          onChange={e => changeVolume(+e.target.value)}
          className="w-full"
          style={{ accentColor: 'var(--toy-spring)' }}
        />
      </div>

      <AmbientSoundMixer
        activeSounds={ambientSounds}
        ambientVolume={ambientVolume}
        onToggle={toggleAmbient}
        onVolumeChange={changeAmbientVolume}
      />

      <button
        type="button"
        onClick={toggleSfx}
        className="w-full min-h-[44px] toy-font text-[11px] font-extrabold no-tap-highlight"
        style={{
          background: sfx ? 'var(--toy-spring)' : 'var(--toy-panel-hi)',
          color: sfx ? '#12200F' : 'var(--toy-ink-soft)',
          border: '2.5px solid var(--toy-outline)',
          borderRadius: 12,
          boxShadow: '0 3px 0 var(--toy-outline)',
        }}
      >
        Toy sounds & haptics: {sfx ? 'on' : 'off'}
      </button>
    </div>
  );
}