import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HistoryItem } from '../types';
import { downloadAudioBlob } from '../lib/storage';

interface AudioPlayerBarProps {
  currentTrack: HistoryItem | null;
  isPlaying: boolean;
  theme: 'light' | 'dark';
  onTogglePlay: () => void;
  onPlaybackEnded: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function AudioPlayerBar({
  currentTrack,
  isPlaying,
  theme,
  onTogglePlay,
  onPlaybackEnded,
}: AudioPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [peaks, setPeaks] = useState<number[]>([]);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);

  // Create object URL and decode waveform peaks when track changes
  useEffect(() => {
    if (!currentTrack) {
      setObjectUrl(null);
      setPeaks([]);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const url = URL.createObjectURL(currentTrack.audioBlob);
    setObjectUrl(url);
    setCurrentTime(0);

    let cancelled = false;
    (async () => {
      try {
        const arrayBuf = await currentTrack.audioBlob.arrayBuffer();
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const decoded = await ctx.decodeAudioData(arrayBuf);
        if (cancelled) {
          ctx.close();
          return;
        }
        const channel = decoded.getChannelData(0);
        const bars = 96;
        const blockSize = Math.max(1, Math.floor(channel.length / bars));
        const computed: number[] = [];
        for (let i = 0; i < bars; i++) {
          let sum = 0;
          const start = i * blockSize;
          for (let j = 0; j < blockSize && start + j < channel.length; j++) {
            const val = Math.abs(channel[start + j]);
            if (val > sum) sum = val;
          }
          computed.push(Math.max(0.08, Math.min(1, sum)));
        }
        setPeaks(computed);
        setDuration(decoded.duration);
        ctx.close();
      } catch {
        // Fallback flat waveform if decodeAudioData fails
        setPeaks(Array.from({ length: 72 }, (_, i) => 0.25 + ((i * 7) % 5) * 0.12));
      }
    })();

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [currentTrack]);

  // Sync play/pause
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !objectUrl) return;
    audio.playbackRate = playbackRate;
    audio.volume = muted ? 0 : volume;
    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying, objectUrl, playbackRate, volume, muted]);

  // Draw waveform on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || peaks.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const progress = duration > 0 ? currentTime / duration : 0;
    const barCount = peaks.length;
    const gap = 2;
    const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);
    const isDark = theme === 'dark';

    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, '#f43f8e');
    grad.addColorStop(0.5, '#d946ef');
    grad.addColorStop(1, '#6366f1');

    peaks.forEach((p, idx) => {
      const x = idx * (barWidth + gap);
      const barH = Math.max(4, p * (height - 8));
      const y = (height - barH) / 2;
      const ratio = idx / barCount;
      const played = ratio <= progress;

      if (played) {
        ctx.fillStyle = isDark ? grad : '#0f0f10';
        ctx.shadowColor = isDark ? 'rgba(217, 70, 239, 0.45)' : 'transparent';
        ctx.shadowBlur = isDark ? 6 : 0;
      } else {
        ctx.fillStyle = isDark ? 'rgba(168, 85, 247, 0.22)' : '#d4d4d8';
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barH, 2);
      ctx.fill();
    });
  }, [peaks, currentTime, duration, theme]);

  const handleSeek = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const audio = audioRef.current;
    if (!canvas || !audio || !duration) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const skip = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(duration || 0, audio.currentTime + delta));
    setCurrentTime(audio.currentTime);
  };

  const cycleRate = () => {
    const rates = [0.75, 1, 1.25, 1.5];
    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(next);
  };

  if (!currentTrack) {
    return (
      <footer className="h-12 sm:h-16 shrink-0 border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0b0a11]/95 px-4 sm:px-6 flex items-center justify-between text-xs text-zinc-400 dark:text-zinc-500">
        <span className="truncate">No audio loaded yet — generate speech to preview &amp; download WAV.</span>
        <span className="hidden sm:inline font-mono shrink-0 ml-3 dark:text-fuchsia-300/60">24 kHz WAV · Qwen3-TTS</span>
      </footer>
    );
  }

  return (
    <footer className="h-16 sm:h-20 shrink-0 border-t border-zinc-200 dark:border-white/10 bg-white/95 dark:bg-[#0b0a11]/95 backdrop-blur-xl px-3 sm:px-5 flex items-center gap-2.5 sm:gap-5">
      {objectUrl && (
        <audio
          ref={audioRef}
          src={objectUrl}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (!duration) setDuration(e.currentTarget.duration);
          }}
          onEnded={onPlaybackEnded}
        />
      )}

      {/* Track Info */}
      <div className="w-28 sm:w-52 shrink-0 min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {currentTrack.voiceName}
          </span>
          <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 shrink-0">
            {currentTrack.mode}
          </span>
        </div>
        <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
          {currentTrack.text}
        </p>
      </div>

      {/* Transport Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={() => skip(-10)}
          title="Back 10s"
          className="hidden sm:inline-flex p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={onTogglePlay}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-950 dark:bg-gradient-to-br dark:from-pink-500 dark:via-fuchsia-600 dark:to-violet-600 text-white flex items-center justify-center hover:scale-105 transition-transform shadow-sm dark:shadow-[0_0_20px_rgba(217,70,239,0.45)]"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <button
          onClick={() => skip(10)}
          title="Forward 10s"
          className="hidden sm:inline-flex p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>

      {/* Waveform + Timestamps */}
      <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
        <span className="hidden sm:inline text-[11px] font-mono text-zinc-500 dark:text-zinc-400 w-10 text-right shrink-0">
          {formatTime(currentTime)}
        </span>
        <canvas
          ref={canvasRef}
          onClick={handleSeek}
          className="flex-1 h-9 sm:h-10 cursor-pointer"
          title="Click anywhere on waveform to seek"
        />
        <span className="text-[10px] sm:text-[11px] font-mono text-zinc-500 dark:text-zinc-400 w-9 sm:w-10 shrink-0">
          {formatTime(duration)}
        </span>
      </div>

      {/* Right Controls: Speed, Volume, Download */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          onClick={cycleRate}
          className="hidden sm:inline-flex px-2 py-1 rounded-lg text-xs font-mono font-medium border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          title="Playback speed"
        >
          {playbackRate}x
        </button>

        <div className="hidden md:flex items-center gap-1.5">
          <button
            onClick={() => setMuted((m) => !m)}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            {muted || volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(parseFloat(e.target.value));
            }}
            className="w-16 accent-zinc-900 dark:accent-white cursor-pointer"
          />
        </div>

        <button
          onClick={() =>
            downloadAudioBlob(
              currentTrack.audioBlob,
              `voxstudio-${currentTrack.voiceName.toLowerCase().replace(/\s+/g, '-')}-${currentTrack.createdAt}.wav`,
            )
          }
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">WAV</span>
        </button>
      </div>
    </footer>
  );
}
