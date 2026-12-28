import { useEffect, useRef } from 'react';

interface FlourParticlesProps {
  mode?: 'flour' | 'embers' | 'mixed';
  density?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  kind: 'flour' | 'ember';
  wobble: number;
  speed: number;
}

/**
 * Lightweight ambient Canvas2D layer rendering floating flour specks and warm
 * rising brick-oven embers with prefers-reduced-motion support.
 */
export function FlourParticles({
  mode = 'mixed',
  density = 46,
  className = '',
}: FlourParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      particles = Array.from({ length: density }, (_, idx) => {
        const isEmber =
          mode === 'embers' || (mode === 'mixed' && idx % 3 === 0);
        return {
          x: Math.random() * Math.max(width, 320),
          y: Math.random() * Math.max(height, 240),
          r: isEmber ? 1.3 + Math.random() * 2.4 : 1.0 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.25,
          vy: isEmber ? -(0.35 + Math.random() * 0.75) : 0.16 + Math.random() * 0.34,
          alpha: isEmber ? 0.45 + Math.random() * 0.45 : 0.2 + Math.random() * 0.35,
          kind: isEmber ? 'ember' : 'flour',
          wobble: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.9,
        };
      });
    };

    resize();
    seed();

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(time * 0.001 * p.speed + p.wobble) * 0.22;
          p.y += p.vy;
        }
        if (p.kind === 'ember' && p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        } else if (p.kind === 'flour' && p.y > height + 12) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.kind === 'ember') {
          ctx.fillStyle = `rgba(244, 154, 62, ${p.alpha})`;
        } else {
          ctx.fillStyle = `rgba(248, 238, 222, ${p.alpha})`;
        }
        ctx.fill();
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    const onResize = () => {
      resize();
      if (reducedMotion) drawFrame(0);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [density, mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
