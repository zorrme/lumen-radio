'use client';

import { useEffect, useRef, useState } from 'react';
import { WaveformCanvas } from './WaveformCanvas';

type Props = {
  src: string;
  station?: string;
  trackTitle?: string;
  trackArtist?: string;
  format?: string;
};

export function LosslessPlayer({
  src,
  station = 'Nordic Late Night',
  trackTitle = 'Glasshouse',
  trackArtist = 'Aria Lindqvist',
  format = 'FLAC · 24-bit · 96 kHz',
}: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [analyserReady, setAnalyserReady] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => {
      setProgress(audio.currentTime);
      if (!Number.isNaN(audio.duration)) setDuration(audio.duration);
    };
    const onEnd = () => setIsPlaying(false);
    const onLoaded = () => {
      if (!Number.isNaN(audio.duration)) setDuration(audio.duration);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('loadedmetadata', onLoaded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('loadedmetadata', onLoaded);
    };
  }, []);

  function ensureAnalyser() {
    if (analyserRef.current) return analyserRef.current;
    const audio = audioRef.current;
    if (!audio) return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtor();
    const source = ctx.createMediaElementSource(audio);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.78;
    source.connect(analyser);
    analyser.connect(ctx.destination);
    audioCtxRef.current = ctx;
    analyserRef.current = analyser;
    sourceRef.current = source;
    setAnalyserReady(true);
    return analyser;
  }

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    ensureAnalyser();
    if (audioCtxRef.current?.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * duration;
  }

  const pct = duration ? (progress / duration) * 100 : 0;

  return (
    <div className="relative isolate overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/80 backdrop-blur-sm">
      <div className="absolute inset-0 hero-glow pointer-events-none" />
      <div className="grain" />

      <div className="relative p-6 sm:p-7">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] ${
                isPlaying ? 'pulse-dot' : 'opacity-40'
              }`}
            />
            <span>{isPlaying ? 'On air' : 'Standby'}</span>
          </div>
          <span className="hidden sm:block">{station}</span>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="font-display text-2xl leading-tight text-[var(--color-fg)] sm:text-3xl">
              {trackTitle}
            </div>
            <div className="mt-1 text-sm text-[var(--color-fg-muted)]">
              {trackArtist}
            </div>
          </div>
          <button
            onClick={toggle}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="group relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-bg)] hover:scale-105 active:scale-95"
          >
            {isPlaying ? (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <rect x="3" y="2" width="4" height="14" rx="1" />
                <rect x="11" y="2" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5 2.5v15l13-7.5L5 2.5z" />
              </svg>
            )}
          </button>
        </div>

        <div className="mt-6">
          <WaveformCanvas
            analyser={analyserReady ? analyserRef.current : null}
            isPlaying={isPlaying}
            height={88}
          />
        </div>

        <div className="mt-5">
          <div
            onClick={seek}
            role="slider"
            aria-valuemin={0}
            aria-valuemax={duration || 0}
            aria-valuenow={progress}
            tabIndex={0}
            className="group relative h-[3px] cursor-pointer overflow-hidden rounded-full bg-[var(--color-line-strong)]"
          >
            <div
              className="absolute inset-y-0 left-0 bg-[var(--color-accent)]"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
            <span className="tabular-nums">{formatTime(progress)}</span>
            <span className="text-[var(--color-accent-dim)]">{format}</span>
            <span className="tabular-nums">{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      <audio ref={audioRef} src={src} preload="metadata" crossOrigin="anonymous" />
    </div>
  );
}

function formatTime(sec: number) {
  if (!Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
