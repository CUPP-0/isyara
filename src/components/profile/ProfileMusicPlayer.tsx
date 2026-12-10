import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { ShopItem } from '../../types/shop';
import { parseItemMetadata } from '../../types/shop';

interface ProfileMusicPlayerProps {
  musicItem: ShopItem;
  volume: number;
  onVolumeChange?: (nextVolume: number) => void;
  compact?: boolean;
}

const PRESET_MELODIES: Record<
  string,
  { notes: number[]; wave: OscillatorType; tempoMs: number }
> = {
  lo_fi_breeze: {
    notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66],
    wave: 'triangle',
    tempoMs: 520,
  },
  sunset_marimba: {
    notes: [329.63, 392.0, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0],
    wave: 'sine',
    tempoMs: 360,
  },
  starlight_piano: {
    notes: [293.66, 369.99, 440.0, 587.33, 523.25, 440.0, 369.99, 329.63],
    wave: 'sine',
    tempoMs: 620,
  },
};

export const ProfileMusicPlayer: React.FC<ProfileMusicPlayerProps> = ({
  musicItem,
  volume,
  onVolumeChange,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [localVolume, setLocalVolume] = useState(volume);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    setLocalVolume(volume);
  }, [volume]);

  const stopPlayback = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
      gainRef.current = null;
    }
    setIsPlaying(false);
  };

  // Stop playback when the selected track changes or component unmounts (never autoplay)
  useEffect(() => {
    stopPlayback();
    return () => {
      stopPlayback();
    };
  }, [musicItem.id, musicItem.audioUrl, musicItem.presetKey]);

  const effectiveGain = muted ? 0 : Math.max(0, Math.min(1, localVolume / 100));

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = effectiveGain;
    }
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setTargetAtTime(
        effectiveGain * 0.16,
        audioCtxRef.current.currentTime,
        0.04,
      );
    }
  }, [effectiveGain]);

  const startPlayback = async () => {
    if (musicItem.audioUrl) {
      const el = new Audio(musicItem.audioUrl);
      el.loop = true;
      el.volume = effectiveGain;
      audioElRef.current = el;
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    const masterGain = ctx.createGain();
    masterGain.gain.value = effectiveGain * 0.16;
    masterGain.connect(ctx.destination);

    audioCtxRef.current = ctx;
    gainRef.current = masterGain;
    stepRef.current = 0;

    const melody = PRESET_MELODIES[musicItem.presetKey] ?? PRESET_MELODIES.lo_fi_breeze;

    const playNote = () => {
      if (!audioCtxRef.current || !gainRef.current) return;
      const now = audioCtxRef.current.currentTime;
      const freq = melody.notes[stepRef.current % melody.notes.length];
      stepRef.current += 1;

      const osc = audioCtxRef.current.createOscillator();
      const env = audioCtxRef.current.createGain();
      osc.type = melody.wave;
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.9, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, now + melody.tempoMs / 1000);

      osc.connect(env);
      env.connect(gainRef.current);
      osc.start(now);
      osc.stop(now + melody.tempoMs / 1000 + 0.05);
    };

    playNote();
    timerRef.current = window.setInterval(playNote, melody.tempoMs);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  };

  const meta = parseItemMetadata(musicItem.metadataJson);
  const toneLabel = typeof meta.tone === 'string' ? meta.tone : 'Original ISYARA Loop';

  return (
    <div
      className={`rounded-2xl border border-[#DCE8F8] bg-white/95 text-[#0F2342] ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      } flex flex-wrap items-center justify-between gap-3`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Jeda ${musicItem.name}` : `Putar ${musicItem.name}`}
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            isPlaying
              ? 'bg-[#1E88E5] text-white'
              : 'bg-[#EBF4FF] text-[#1E88E5] hover:bg-[#DBEAFE]'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-[#0F2342] truncate flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-[#1E88E5] shrink-0" />
            <span className="truncate">{musicItem.name}</span>
          </p>
          <p className="text-[11px] text-[#64748B] truncate">
            {isPlaying ? 'Sedang diputar' : toneLabel}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMuted((prev) => !prev)}
          aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F2342] hover:bg-[#F1F5F9]"
        >
          {muted || localVolume === 0 ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={muted ? 0 : localVolume}
          onChange={(e) => {
            const val = Number(e.target.value);
            setMuted(false);
            setLocalVolume(val);
            onVolumeChange?.(val);
          }}
          aria-label="Volume musik profil"
          className="w-20 accent-[#1E88E5] cursor-pointer"
        />
      </div>
    </div>
  );
};
