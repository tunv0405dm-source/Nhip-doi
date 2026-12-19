import { useEffect, useRef } from 'react';
import type { FloatingFx } from '../types/game';

interface StageAmbientCanvasProps {
  fxQueue: FloatingFx[];
}

interface ActiveParticle {
  id: number;
  text: string;
  color: string;
  xRatio: number;
  y: number;
  vy: number;
  life: number;
}

export function StageAmbientCanvas({ fxQueue }: StageAmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ActiveParticle[]>([]);
  const lastSeenIdRef = useRef(0);

  useEffect(() => {
    for (const item of fxQueue) {
      if (item.id > lastSeenIdRef.current) {
        lastSeenIdRef.current = item.id;
        particlesRef.current.push({
          id: item.id,
          text: item.text,
          color: item.color,
          xRatio: 0.5 + (Math.random() * 0.14 - 0.07),
          y: 0.48,
          vy: -0.0042,
          life: 1,
        });
      }
    }
    if (particlesRef.current.length > 18) {
      particlesRef.current.splice(0, particlesRef.current.length - 18);
    }
  }, [fxQueue]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const motes = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 1.7,
      vx: (Math.random() - 0.5) * 0.00024,
      vy: -0.00018 - Math.random() * 0.00032,
      alpha: 0.14 + Math.random() * 0.26,
    }));

    const tick = () => {
      if (!document.hidden) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        for (const m of motes) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -0.05) {
            m.y = 1.05;
            m.x = Math.random();
          }
          if (m.x < 0) m.x = 1;
          if (m.x > 1) m.x = 0;

          ctx.beginPath();
          ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 230, 138, ${m.alpha})`;
          ctx.fill();
        }

        const parts = particlesRef.current;
        if (parts.length > 0) {
          ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = 'rgba(14, 16, 21, 0.85)';

          for (let i = parts.length - 1; i >= 0; i -= 1) {
            const p = parts[i];
            p.y += p.vy;
            p.life -= 0.014;
            if (p.life <= 0) {
              parts.splice(i, 1);
              continue;
            }
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.strokeText(p.text, p.xRatio * width, p.y * height);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, p.xRatio * width, p.y * height);
          }
          ctx.globalAlpha = 1;
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-20"
      aria-hidden="true"
    />
  );
}
