'use client';

import { useEffect, useRef } from 'react';

type Props = {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  height?: number;
};

export function WaveformCanvas({ analyser, isPlaying, height = 120 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const idlePhaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    }
    resize();

    const observer = new ResizeObserver(() => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      resize();
    });
    observer.observe(canvas);

    const BARS = 64;
    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    function draw() {
      if (!canvas || !ctx) return;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);

      const gap = 3;
      const barWidth = (w - gap * (BARS - 1)) / BARS;
      const center = h / 2;

      let amps: number[];
      if (isPlaying && analyser && data) {
        analyser.getByteFrequencyData(data);
        amps = new Array(BARS).fill(0).map((_, i) => {
          const start = Math.floor((i / BARS) * (data.length * 0.7));
          const end = Math.floor(((i + 1) / BARS) * (data.length * 0.7));
          let sum = 0;
          for (let j = start; j < end; j++) sum += data[j];
          const avg = sum / Math.max(1, end - start) / 255;
          return Math.pow(avg, 0.85);
        });
      } else {
        idlePhaseRef.current += 0.012;
        amps = new Array(BARS).fill(0).map((_, i) => {
          const t = idlePhaseRef.current + i * 0.18;
          return (
            0.12 +
            0.08 * Math.sin(t) +
            0.05 * Math.sin(t * 1.7 + i * 0.05) +
            0.03 * Math.sin(t * 3.3)
          );
        });
      }

      for (let i = 0; i < BARS; i++) {
        const amp = amps[i];
        const barH = Math.max(2, amp * h * 0.92);
        const x = i * (barWidth + gap);
        const y = center - barH / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + barH);
        gradient.addColorStop(0, 'rgba(232, 194, 138, 0.95)');
        gradient.addColorStop(0.5, 'rgba(232, 194, 138, 0.6)');
        gradient.addColorStop(1, 'rgba(232, 194, 138, 0.95)');

        ctx.fillStyle = gradient;
        const radius = Math.min(barWidth / 2, 2);
        roundRect(ctx, x, y, barWidth, barH, radius);
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      observer.disconnect();
    };
  }, [analyser, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full"
      style={{ height: `${height}px` }}
      aria-hidden
    />
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
