'use client';

import { useEffect, useRef, useState } from 'react';
import type Hls from 'hls.js';
import { WaveformCanvas } from './WaveformCanvas';

type Status =
  | 'idle'
  | 'connecting'
  | 'buffering'
  | 'live'
  | 'paused'
  | 'error';

type Codec = 'FLAC' | 'AAC' | '—';

type Props = {
  src: string;
  station: string;
  label?: string;
  // Direct URL to a single (audio-only) sub-playlist, used in browsers without
  // native HLS so we sidestep master-playlist level selection entirely.
  fallbackSrc?: string;
};

function browserSupportsFlacInMse(): boolean {
  if (typeof window === 'undefined' || !('MediaSource' in window)) return false;
  const ms = (window as unknown as { MediaSource: typeof MediaSource })
    .MediaSource;
  try {
    return (
      ms.isTypeSupported('audio/mp4; codecs="flac"') ||
      ms.isTypeSupported('audio/mp4; codecs="fLaC"')
    );
  } catch {
    return false;
  }
}

export function HlsRadioPlayer({
  src,
  station,
  label = 'Live · HLS · lossless when supported',
  fallbackSrc,
}: Props) {
  const audioRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const intentRef = useRef<'playing' | 'paused'>('paused');
  const lastResumeRef = useRef<number>(0);

  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.85);
  const [bitrate, setBitrate] = useState<string>('—');
  const [codec, setCodec] = useState<Codec>('—');

  // Attach <audio> event listeners once so React state mirrors real playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlaying = () => setStatus('live');
    const onWaiting = () => {
      if (intentRef.current === 'playing') setStatus('buffering');
    };
    const onPause = () => {
      if (intentRef.current === 'playing') {
        setStatus('buffering');
        const now = Date.now();
        if (now - lastResumeRef.current > 2000) {
          lastResumeRef.current = now;
          audio.play().catch(() => {
            /* surfaced via 'error' event */
          });
        }
      } else {
        setStatus('paused');
      }
    };
    const onStalled = () => {
      if (intentRef.current === 'playing') setStatus('buffering');
    };
    const onEnded = () => {
      intentRef.current = 'paused';
      setStatus('paused');
    };
    const onError = () => {
      const err = (audio as HTMLVideoElement).error;
      setStatus('error');
      setError(`Audio element error${err?.code ? ' ' + err.code : ''}`);
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('stalled', onStalled);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('stalled', onStalled);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, []);

  useEffect(() => {
    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, []);

  // Watchdog: every 3s, if we're supposed to be playing but are stuck
  // (paused, no time advancement, or buffer underrun), seek to the live edge
  // and resume. Bounded so it can't loop forever.
  useEffect(() => {
    let lastTime = 0;
    let stuckCount = 0;
    const interval = setInterval(() => {
      const audio = audioRef.current;
      if (!audio || intentRef.current !== 'playing') {
        stuckCount = 0;
        return;
      }
      const advanced = audio.currentTime > lastTime + 0.01;
      lastTime = audio.currentTime;
      if (advanced && !audio.paused) {
        stuckCount = 0;
        return;
      }
      stuckCount += 1;
      if (stuckCount < 2) return; // give one tick of grace
      stuckCount = 0;
      try {
        const seekable = audio.seekable;
        if (seekable && seekable.length > 0) {
          const liveEdge = Math.max(
            0,
            seekable.end(seekable.length - 1) - 4,
          );
          if (Number.isFinite(liveEdge) && liveEdge > audio.currentTime) {
            audio.currentTime = liveEdge;
          }
        }
      } catch {
        /* ignore — seek may fail before metadata loads */
      }
      audio.play().catch(() => {});
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  async function attachStream(): Promise<void> {
    const audio = audioRef.current;
    if (!audio) return;

    // Prefer hls.js wherever it's supported (Chrome, Edge, Firefox).
    // Only fall back to the element's native HLS support on Safari, where
    // Hls.isSupported() returns false. Note: Chromium's canPlayType lies and
    // returns "maybe" for HLS even though it can't actually decode it, so we
    // must NOT branch on canPlayType first.
    const mod = await import('hls.js');
    const HlsCtor = mod.default;

    if (HlsCtor.isSupported()) {
      // continue to the hls.js setup below
    } else if (audio.canPlayType('application/vnd.apple.mpegurl')) {
      console.log('[player] using native HLS path');
      audio.src = src;
      setCodec(browserSupportsFlacInMse() ? 'FLAC' : 'AAC');
      return;
    } else {
      setStatus('error');
      setError('Your browser does not support HLS streaming.');
      return;
    }

    // In Chrome/Firefox, point hls.js at the AAC sub-playlist directly so it
    // never has to demux FLAC-in-fMP4 and never has to swap levels mid-stream.
    const directSrc = fallbackSrc ?? src.replace(/live\.m3u8$/, 'aac_hifi.m3u8');
    setCodec('AAC');

    const hls = new HlsCtor({
      lowLatencyMode: false,
      enableWorker: true,
      // Report Infinity duration so the <audio> element never thinks it has
      // reached the end of a live stream while waiting for the next playlist
      // refresh. Without this, Chrome auto-pauses after the initial buffer.
      liveDurationInfinity: true,
      maxBufferLength: 30,
      maxMaxBufferLength: 60,
      backBufferLength: 30,
      liveSyncDurationCount: 3,
      liveMaxLatencyDurationCount: 10,
    });
    hlsRef.current = hls;

    hls.on(HlsCtor.Events.LEVEL_LOADED, (_e, data) => {
      const lvl = hls.levels?.[data.level];
      if (lvl?.bitrate) {
        setBitrate(`${Math.round(lvl.bitrate / 1000)} kbps`);
      }
    });

    hls.on(HlsCtor.Events.ERROR, (_e, data) => {
      if (!data.fatal) {
        if (data.type === HlsCtor.ErrorTypes.MEDIA_ERROR) {
          try {
            hls.recoverMediaError();
          } catch {
            /* surface only if it goes fatal */
          }
        }
        return;
      }
      switch (data.type) {
        case HlsCtor.ErrorTypes.NETWORK_ERROR:
          try {
            hls.startLoad();
          } catch {
            setStatus('error');
            setError('Network error — reconnecting failed.');
          }
          break;
        case HlsCtor.ErrorTypes.MEDIA_ERROR:
          try {
            hls.recoverMediaError();
          } catch {
            setStatus('error');
            setError('Media error — could not recover.');
          }
          break;
        default:
          setStatus('error');
          setError(`Stream error: ${data.details ?? data.type}`);
      }
    });

    hls.loadSource(directSrc);
    hls.attachMedia(audio);
  }

  async function play() {
    const audio = audioRef.current;
    if (!audio) return;
    intentRef.current = 'playing';
    setError(null);
    setStatus('connecting');
    try {
      if (!audio.src && !hlsRef.current) {
        await attachStream();
      }
      await audio.play();
      // The 'playing' event listener flips status to 'live'.
    } catch (e) {
      intentRef.current = 'paused';
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Playback failed.');
    }
  }

  function pause() {
    intentRef.current = 'paused';
    audioRef.current?.pause();
    // The 'pause' event listener flips status to 'paused'.
  }

  function changeVolume(v: number) {
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  }

  const isLive = status === 'live';
  const isBusy = status === 'connecting' || status === 'buffering';
  const showPlaying = isLive || isBusy;
  const statusLabel =
    status === 'live'
      ? 'On air'
      : status === 'connecting'
        ? 'Connecting'
        : status === 'buffering'
          ? 'Buffering'
          : status === 'paused'
            ? 'Paused'
            : status === 'error'
              ? 'Off air'
              : 'Standby';

  return (
    <div className="relative isolate overflow-hidden rounded-3xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/80 backdrop-blur-sm">
      <div className="absolute inset-0 hero-glow pointer-events-none" />
      <div className="grain" />

      <div className="relative p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.22em] text-[var(--color-fg-muted)]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] ${
                isLive ? 'pulse-dot' : 'opacity-40'
              }`}
            />
            <span>{statusLabel}</span>
          </div>
          <span className="text-[var(--color-accent-dim)]">{label}</span>
        </div>

        <div className="mt-7 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <div className="text-[12px] uppercase tracking-[0.22em] text-[var(--color-fg-dim)]">
              Streaming now
            </div>
            <div className="mt-3 font-display text-[36px] leading-[1.02] tracking-tight text-[var(--color-fg)] sm:text-[48px]">
              {station}
            </div>
            <div className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
              A continuous transmission, lossless where your browser supports it.
            </div>
          </div>
          <button
            onClick={showPlaying ? pause : play}
            disabled={status === 'connecting'}
            aria-label={showPlaying ? 'Pause' : 'Play'}
            className="group relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-bg)] hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-70"
          >
            {isBusy ? (
              <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : isLive ? (
              <svg width="20" height="20" viewBox="0 0 18 18" fill="currentColor">
                <rect x="3" y="2" width="4" height="14" rx="1" />
                <rect x="11" y="2" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5 2.5v15l13-7.5L5 2.5z" />
              </svg>
            )}
          </button>
        </div>

        <div className="mt-9">
          <WaveformCanvas analyser={null} isPlaying={isLive} height={140} />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="flex items-center gap-3">
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              className="text-[var(--color-fg-muted)]"
            >
              <path
                d="M4 8h3l4-3v10l-4-3H4V8z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M14 7c1.2 1 1.2 5 0 6"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => changeVolume(parseFloat(e.target.value))}
              aria-label="Volume"
              className="flex-1 accent-[var(--color-accent)]"
            />
            <span className="w-10 text-right text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)] tabular-nums">
              {Math.round(volume * 100)}
            </span>
          </div>

          <div className="flex items-center gap-6 text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
            <div>
              <span className="text-[var(--color-fg-muted)]">Bitrate</span>
              <span className="ml-2 text-[var(--color-fg)]">{bitrate}</span>
            </div>
            <div>
              <span className="text-[var(--color-fg-muted)]">Codec</span>
              <span className="ml-2 text-[var(--color-fg)]">HLS / {codec}</span>
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-5 text-[12px] text-red-400/90">{error}</p>
        )}
      </div>

      <video
        ref={audioRef}
        preload="none"
        playsInline
        muted={false}
        className="hidden"
        aria-hidden
      />
    </div>
  );
}
