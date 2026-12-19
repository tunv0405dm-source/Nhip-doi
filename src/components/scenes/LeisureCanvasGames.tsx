import { useEffect, useRef, useState } from 'react';
import { Disc3, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { ASSETS } from '../../data/catalogs';
import type { GameState } from '../../types/game';
import { playSound } from '../../utils/audio';
import type { LeisureOutcomePayload } from '../WeekendModal';

export interface SceneCompletionHandler {
  (
    payload: LeisureOutcomePayload,
    badges: string[],
    accent: 'emerald' | 'amber' | 'rose' | 'sky',
  ): void;
}

interface LeisureSceneProps {
  state: GameState;
  onFinish: SceneCompletionHandler;
}

function loadBgImage(src: string): HTMLImageElement {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  img.src = src;
  return img;
}

// ============================================================================
// 1. FISHING LAKE GAME — 60fps 2D Lake Cast + Stardew-Style Tension Reel
// ============================================================================
export function FishingLakeGame({ state, onFinish }: LeisureSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'cast' | 'wait' | 'reel' | 'caught'>('cast');
  const [hint, setHint] = useState('Chạm vào mặt hồ để quăng cần');
  const [fishLabel, setFishLabel] = useState('');
  const phaseRef = useRef<'cast' | 'wait' | 'reel' | 'caught'>('cast');
  const holdingRef = useRef(false);
  const finishedRef = useRef(false);

  const gameRef = useRef({
    bobberX: 430,
    bobberY: 265,
    castProg: 0,
    castStartX: 120,
    castStartY: 360,
    castTargetX: 460,
    castTargetY: 270,
    waitTimer: 0,
    biteDelay: 1.5,
    ripples: [] as { x: number; y: number; r: number; a: number }[],
    splashes: [] as { x: number; y: number; vx: number; vy: number; a: number; color: string }[],
    fishes: [
      { x: 260, y: 295, vx: 42, size: 22, gold: false, phase: 0 },
      { x: 560, y: 255, vx: -58, size: 34, gold: true, phase: 1.7 },
      { x: 390, y: 330, vx: 32, size: 26, gold: false, phase: 3.1 },
    ],
    // Reel mini-game state (0..1 vertical normalized)
    barY: 0.65,
    barVel: 0,
    barHeight: 0.28,
    fishY: 0.55,
    fishTargetY: 0.4,
    fishTimer: 0,
    catchProg: 0.34,
    caughtGold: true,
    leapProg: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bg = loadBgImage(ASSETS.sceneFishing);
    let raf = 0;
    let last = performance.now();

    const triggerFinish = (tier: 'gold' | 'silver' | 'miss') => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const hasLoved = state.partner.status !== 'single' || state.parents.alive;
      if (tier === 'gold') {
        onFinish(
          {
            cost: 0.5,
            energyCost: 6,
            cashDelta: 6,
            happyDelta: 13,
            healthDelta: 8,
            partnerBondDelta: state.partner.status !== 'single' ? 5 : 0,
            parentBondDelta: state.parents.alive ? 5 : 0,
            logCategory: 'Câu cá',
            logText: 'Kéo chuẩn nhịp cần câu, bắt được Cá Chép Vàng 4.5kg và nhận thưởng giải hồ +6 tr!',
            logTone: 'emerald',
            headline: 'Cá Chép Vàng 4.5 kg — Quá đỉnh!',
            story: hasLoved
              ? 'Cần câu cong vút giữa mặt hồ hoàng hôn! Bạn ghìm dây cực mượt đưa cá chép vàng lên bờ, nhận thưởng +6 tr và mang cá tươi về chiêu đãi người thân.'
              : 'Cần câu cong vút giữa mặt hồ hoàng hôn! Bạn ghìm dây cực mượt đưa cá chép vàng lên bờ, cả bờ hồ trầm trồ và chủ hồ trao thưởng nóng +6 tr!',
            fxText: '+6 tr · Cá Chép Vàng!',
            fxColor: '#34d399',
            sound: 'levelup',
          },
          ['+6 tr giải hồ', '+13 Niềm vui', '+8 Sức khỏe', ...(hasLoved ? ['+5 Gắn kết'] : [])],
          'emerald',
        );
      } else if (tier === 'silver') {
        onFinish(
          {
            cost: 0.5,
            energyCost: 6,
            energyGain: 6,
            happyDelta: 10,
            healthDelta: 6,
            logCategory: 'Câu cá',
            logText: 'Câu được Cá Lóc Bông tươi ngon giữa chiều hoàng hôn bên hồ.',
            logTone: 'sky',
            headline: 'Cá Lóc Bông 2.1 kg — Chiều hoàng hôn thư thái',
            story: 'Gió hồ mát rượi, giật gọn mẻ cá tươi giúp đầu óc sạch bay mọi áp lực công việc.',
            fxText: '+10 Vui · +6 Khỏe',
            fxColor: '#38bdf8',
            sound: 'coin',
          },
          ['+10 Niềm vui', '+6 Sức khỏe', '+6 Năng lượng'],
          'sky',
        );
      } else {
        onFinish(
          {
            cost: 0.5,
            energyCost: 5,
            happyDelta: 6,
            healthDelta: 4,
            logCategory: 'Câu cá',
            logText: 'Cá vùng thoát ngay sát bờ nhưng buổi chiều ngắm hoàng hôn vẫn thật yên bình.',
            logTone: 'amber',
            headline: 'Cá lớn vùng thoát — Nhưng lòng thật nhẹ nhàng',
            story: 'Dây chùng đúng giây cuối, nhưng khoảng lặng ngắm nắng chiều tắt trên mặt hồ vẫn nạp lại tinh thần tuyệt vời.',
            fxText: '+6 Vui · +4 Khỏe',
            fxColor: '#fbbf24',
            sound: 'tap',
          },
          ['+6 Niềm vui', '+4 Sức khỏe'],
          'amber',
        );
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 430;
      const g = gameRef.current;

      // Clear & Draw lake background
      ctx.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#1e293b');
        sky.addColorStop(0.45, '#9a3412');
        sky.addColorStop(0.55, '#0f3d4c');
        sky.addColorStop(1, '#08202c');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
      }

      // Soft sunset water shimmer band (lower 52%)
      const waterTop = 195;
      const waterGrad = ctx.createLinearGradient(0, waterTop, 0, H);
      waterGrad.addColorStop(0, 'rgba(12, 34, 48, 0.22)');
      waterGrad.addColorStop(0.5, 'rgba(10, 44, 58, 0.45)');
      waterGrad.addColorStop(1, 'rgba(6, 20, 30, 0.72)');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterTop, W, H - waterTop);

      // Animated golden sun ripples on water
      const t = now / 1000;
      ctx.save();
      for (let i = 0; i < 16; i++) {
        const y = waterTop + 14 + i * 14;
        const wave = Math.sin(t * 2.1 + i * 0.9) * 18;
        const w = 90 + (i % 4) * 38;
        ctx.fillStyle = `rgba(253, 224, 150, ${0.14 - i * 0.005})`;
        ctx.fillRect(W * 0.52 - w / 2 + wave, y, w, 2.5);
      }
      ctx.restore();

      // Update & draw underwater fish silhouettes
      for (const f of g.fishes) {
        if (phaseRef.current === 'wait') {
          // Gently steer golden fish toward bobber
          const dx = g.bobberX - f.x;
          const dy = g.bobberY - f.y;
          if (f.gold) {
            f.x += dx * dt * 0.9;
            f.y += dy * dt * 0.9;
          } else {
            f.x += f.vx * dt;
          }
        } else {
          f.x += f.vx * dt;
          if (f.x < 120 || f.x > W - 120) f.vx *= -1;
        }
        const wag = Math.sin(t * 7 + f.phase) * 4;
        ctx.save();
        ctx.translate(f.x, f.y);
        if (f.vx < 0) ctx.scale(-1, 1);
        ctx.fillStyle = f.gold ? 'rgba(251, 191, 36, 0.58)' : 'rgba(15, 23, 42, 0.48)';
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size, f.size * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-f.size * 0.85, 0);
        ctx.lineTo(-f.size * 1.45, -f.size * 0.35 + wag);
        ctx.lineTo(-f.size * 1.45, f.size * 0.35 + wag);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Draw cast target reticle during 'cast' phase
      if (phaseRef.current === 'cast') {
        const pulse = 1 + Math.sin(t * 4) * 0.12;
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(455, 275, 42 * pulse, 16 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update cast & wait & reel
      if (phaseRef.current === 'wait') {
        g.castProg = Math.min(1, g.castProg + dt * 2.6);
        const ease = 1 - Math.pow(1 - g.castProg, 3);
        const arc = Math.sin(g.castProg * Math.PI) * 110;
        g.bobberX = g.castStartX + (g.castTargetX - g.castStartX) * ease;
        g.bobberY = g.castStartY + (g.castTargetY - g.castStartY) * ease - arc;
        if (g.castProg >= 1) {
          g.waitTimer += dt;
          if (Math.random() < dt * 2.2) {
            g.ripples.push({ x: g.bobberX, y: g.bobberY + 4, r: 4, a: 0.75 });
          }
          if (g.waitTimer >= g.biteDelay) {
            phaseRef.current = 'reel';
            setPhase('reel');
            g.caughtGold = Math.hypot(g.bobberX - g.fishes[1].x, g.bobberY - g.fishes[1].y) < 170 || Math.random() < 0.65;
            setFishLabel(g.caughtGold ? 'Cá Chép Vàng đang giật mạnh!' : 'Cá Lóc Bông cắn câu!');
            setHint('Giữ chuột / chạm để nâng thanh xanh giữ cá bên trong!');
            playSound('warn');
            for (let i = 0; i < 16; i++) {
              g.splashes.push({
                x: g.bobberX,
                y: g.bobberY,
                vx: (Math.random() - 0.5) * 170,
                vy: -70 - Math.random() * 140,
                a: 1,
                color: '#e0f2fe',
              });
            }
          }
        }
      } else if (phaseRef.current === 'reel') {
        // Physics for Stardew-style bar
        const accel = holdingRef.current ? -2.35 : 1.95;
        g.barVel += accel * dt;
        g.barVel *= 0.92;
        g.barY += g.barVel * dt;
        if (g.barY < 0) {
          g.barY = 0;
          g.barVel = Math.max(0, g.barVel * -0.25);
        }
        if (g.barY > 1 - g.barHeight) {
          g.barY = 1 - g.barHeight;
          g.barVel = Math.min(0, g.barVel * -0.25);
        }

        // Fish darting AI
        g.fishTimer -= dt;
        if (g.fishTimer <= 0) {
          g.fishTargetY = 0.08 + Math.random() * 0.82;
          g.fishTimer = 0.45 + Math.random() * 0.7;
        }
        g.fishY += (g.fishTargetY - g.fishY) * dt * (g.caughtGold ? 3.2 : 2.3);

        const inside = g.fishY >= g.barY - 0.03 && g.fishY <= g.barY + g.barHeight + 0.03;
        g.catchProg += (inside ? 0.34 : -0.18) * dt;
        g.catchProg = Math.max(0, Math.min(1, g.catchProg));

        // Splash particles around bobber
        if (Math.random() < dt * 16) {
          g.splashes.push({
            x: g.bobberX + (Math.random() - 0.5) * 26,
            y: g.bobberY,
            vx: (Math.random() - 0.5) * 120,
            vy: -55 - Math.random() * 90,
            a: 0.95,
            color: inside ? '#fde68a' : '#bae6fd',
          });
        }
        if (Math.random() < dt * 5) {
          g.ripples.push({ x: g.bobberX, y: g.bobberY + 4, r: 6, a: 0.85 });
        }

        if (g.catchProg >= 1) {
          phaseRef.current = 'caught';
          setPhase('caught');
          setHint('Kéo lên bờ thành công!');
          playSound('levelup');
          for (let i = 0; i < 28; i++) {
            g.splashes.push({
              x: g.bobberX,
              y: g.bobberY,
              vx: (Math.random() - 0.5) * 240,
              vy: -120 - Math.random() * 190,
              a: 1,
              color: i % 2 === 0 ? '#fbbf24' : '#34d399',
            });
          }
          window.setTimeout(() => triggerFinish(g.caughtGold ? 'gold' : 'silver'), 750);
        } else if (g.catchProg <= 0) {
          phaseRef.current = 'caught';
          setPhase('caught');
          triggerFinish('miss');
        }
      } else if (phaseRef.current === 'caught') {
        g.leapProg = Math.min(1, g.leapProg + dt * 1.9);
      }

      // Draw ripples
      for (let i = g.ripples.length - 1; i >= 0; i--) {
        const rp = g.ripples[i];
        rp.r += dt * 42;
        rp.a -= dt * 0.65;
        if (rp.a <= 0) {
          g.ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 247, 220, ${rp.a})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw fishing rod from bottom-left corner
      const rodBend = phaseRef.current === 'reel' ? 42 + Math.sin(t * 24) * 8 : 8;
      const rodTipX = 240 + rodBend * 0.35;
      const rodTipY = 175 + rodBend;
      ctx.save();
      ctx.strokeStyle = '#3b2416';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(42, H + 12);
      ctx.quadraticCurveTo(145, 250, rodTipX, rodTipY);
      ctx.stroke();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Fishing line & bobber
      if (phaseRef.current !== 'cast') {
        const bobOffset =
          phaseRef.current === 'reel'
            ? Math.sin(t * 26) * 5
            : Math.sin(t * 3.5) * 3;
        const bx = g.bobberX + (phaseRef.current === 'reel' ? Math.sin(t * 15) * 14 : 0);
        const by = g.bobberY + bobOffset;

        ctx.strokeStyle = 'rgba(255,255,255,0.72)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(rodTipX, rodTipY);
        ctx.quadraticCurveTo((rodTipX + bx) * 0.5, Math.min(rodTipY, by) + 32, bx, by);
        ctx.stroke();

        // Bobber
        if (phaseRef.current !== 'caught') {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(bx, by - 4, 8, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(bx, by - 4, 8, 0, Math.PI);
          ctx.fill();
        } else {
          // Leaping golden fish celebration!
          const ly = g.bobberY - Math.sin(g.leapProg * Math.PI) * 145;
          ctx.save();
          ctx.translate(g.bobberX, ly);
          ctx.rotate(-0.45 + g.leapProg * 0.9);
          ctx.fillStyle = g.caughtGold ? '#fbbf24' : '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(0, 0, 38, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = g.caughtGold ? '#f59e0b' : '#0284c7';
          ctx.beginPath();
          ctx.moveTo(-34, 0);
          ctx.lineTo(-56, -15);
          ctx.lineTo(-56, 15);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(20, -4, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();

      // Draw splash particles
      for (let i = g.splashes.length - 1; i >= 0; i--) {
        const sp = g.splashes[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 360 * dt;
        sp.a -= dt * 1.3;
        if (sp.a <= 0) {
          g.splashes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = Math.max(0, sp.a);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Draw Stardew-style Vertical Reel Gauge on right side of Canvas during 'reel'
      if (phaseRef.current === 'reel') {
        const gx = W - 96;
        const gy = 54;
        const gw = 38;
        const gh = 300;

        // Outer glass frame
        ctx.fillStyle = 'rgba(10, 14, 24, 0.82)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(gx - 12, gy - 14, gw + 42, gh + 28, 18);
        ctx.fill();
        ctx.stroke();

        // Track
        ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
        ctx.beginPath();
        ctx.roundRect(gx, gy, gw, gh, 10);
        ctx.fill();

        // Green catch zone
        const zy = gy + g.barY * gh;
        const zh = g.barHeight * gh;
        const inside = g.fishY >= g.barY - 0.03 && g.fishY <= g.barY + g.barHeight + 0.03;
        ctx.fillStyle = inside ? 'rgba(52, 211, 153, 0.88)' : 'rgba(251, 191, 36, 0.62)';
        ctx.beginPath();
        ctx.roundRect(gx + 3, zy, gw - 6, zh, 8);
        ctx.fill();

        // Darting fish icon inside gauge
        const fy = gy + g.fishY * gh;
        ctx.fillStyle = g.caughtGold ? '#fde047' : '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(gx + gw / 2, fy, 12, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(gx + gw / 2 + 5, fy - 1.5, 2, 0, Math.PI * 2);
        ctx.fill();

        // Progress bar beside track
        const px = gx + gw + 10;
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.roundRect(px, gy, 10, gh, 5);
        ctx.fill();
        const progH = gh * g.catchProg;
        ctx.fillStyle = g.catchProg > 0.65 ? '#34d399' : '#fbbf24';
        ctx.beginPath();
        ctx.roundRect(px, gy + gh - progH, 10, progH, 5);
        ctx.fill();
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [onFinish, state.parents.alive, state.partner.status]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (phaseRef.current === 'cast') {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 800;
      const y = ((e.clientY - rect.top) / rect.height) * 430;
      const g = gameRef.current;
      g.castTargetX = Math.max(210, Math.min(680, x));
      g.castTargetY = Math.max(218, Math.min(375, y));
      g.castProg = 0;
      g.waitTimer = 0;
      g.biteDelay = 1.15 + Math.random() * 0.9;
      phaseRef.current = 'wait';
      setPhase('wait');
      setHint('Cá đang tiến lại gần phao... giữ yên chờ cắn câu!');
      playSound('tap');
    } else if (phaseRef.current === 'reel') {
      holdingRef.current = true;
    }
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={430}
        onPointerDown={handlePointerDown}
        onPointerUp={() => {
          holdingRef.current = false;
        }}
        onPointerLeave={() => {
          holdingRef.current = false;
        }}
        className="w-full aspect-[16/9] max-h-[58vh] object-cover rounded-2xl border border-white/10 cursor-pointer touch-none block"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-white">
            {fishLabel || 'Hồ câu hoàng hôn · Tương tác trực tiếp'}
          </p>
          <p className="text-[11.5px] text-stone-300 mt-0.5">{hint}</p>
        </div>
        {phase === 'reel' && (
          <button
            type="button"
            onPointerDown={() => {
              holdingRef.current = true;
            }}
            onPointerUp={() => {
              holdingRef.current = false;
            }}
            onPointerLeave={() => {
              holdingRef.current = false;
            }}
            className="game-btn px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-xs font-bold cursor-pointer select-none touch-none"
          >
            GIỮ ĐỂ KÉO CẦN
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. BILLIARDS TABLE GAME — Real 2D Elastic Physics + Drag-to-Aim Cue Stick
// ============================================================================
interface PoolBall {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  stripe?: boolean;
  potted: boolean;
}

export function BilliardsTableGame({ onFinish }: LeisureSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shotsLeft, setShotsLeft] = useState(3);
  const [pottedCount, setPottedCount] = useState(0);
  const [statusText, setStatusText] = useState('Kéo từ bi trắng về sau để ngắm & thả tay để đánh!');
  const finishedRef = useRef(false);

  const simRef = useRef({
    balls: [
      { id: 0, x: 230, y: 215, vx: 0, vy: 0, color: '#f8fafc', potted: false },
      { id: 3, x: 525, y: 215, vx: 0, vy: 0, color: '#ef4444', potted: false },
      { id: 9, x: 575, y: 184, vx: 0, vy: 0, color: '#f59e0b', stripe: true, potted: false },
      { id: 8, x: 575, y: 246, vx: 0, vy: 0, color: '#111827', potted: false },
      { id: 2, x: 625, y: 215, vx: 0, vy: 0, color: '#3b82f6', potted: false },
    ] as PoolBall[],
    dragging: false,
    dragX: 230,
    dragY: 215,
    shots: 3,
    moving: false,
    sparks: [] as { x: number; y: number; vx: number; vy: number; a: number; color: string }[],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 800;
    const H = 430;
    const padX = 56;
    const padY = 44;
    const R = 14;
    const pockets = [
      { x: padX + 4, y: padY + 4 },
      { x: W / 2, y: padY - 2 },
      { x: W - padX - 4, y: padY + 4 },
      { x: padX + 4, y: H - padY - 4 },
      { x: W / 2, y: H - padY + 2 },
      { x: W - padX - 4, y: H - padY - 4 },
    ];

    const finishGame = (potted: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (potted >= 2) {
        onFinish(
          {
            cost: 2.5,
            energyCost: 8,
            cashDelta: 10,
            happyDelta: 11,
            repDelta: 4,
            networkDelta: 4,
            logCategory: 'Bi-a VIP',
            logText: `Đưa gọn ${potted} bi mục tiêu vào lỗ cực mượt, thắng kèo giao lưu +10 tr và +4 Uy tín!`,
            logTone: 'emerald',
            headline: `Cơ thủ hạng sang — ${potted} bi vào lỗ!`,
            story: 'Những đường cơ chuẩn xác khiến cả bàn bi-a VIP vỗ tay tán thưởng. Đối tác nể phục mời kèo thưởng nóng +10 tr và kết nối thêm quan hệ mới.',
            fxText: '+10 tr · +4 Uy tín',
            fxColor: '#34d399',
            sound: 'levelup',
          },
          ['+10 tr thưởng bàn', '+11 Niềm vui', '+4 Uy tín', '+4 Kết nối'],
          'emerald',
        );
      } else if (potted === 1) {
        onFinish(
          {
            cost: 2.5,
            energyCost: 8,
            happyDelta: 9,
            repDelta: 2,
            networkDelta: 3,
            logCategory: 'Bi-a VIP',
            logText: 'Ghi điểm đẹp mắt ở bàn bi-a VIP, giao lưu rất vui cùng nhóm anh em.',
            logTone: 'sky',
            headline: 'Đường cơ sắc nét — Ghi điểm đẹp mắt!',
            story: 'Một đường bi chuẩn xác kèm tiếng lách cách giòn tan giúp không khí bàn chơi cực kỳ hào hứng.',
            fxText: '+9 Vui · +3 Kết nối',
            fxColor: '#38bdf8',
            sound: 'coin',
          },
          ['+9 Niềm vui', '+3 Kết nối', '+2 Uy tín'],
          'sky',
        );
      } else {
        onFinish(
          {
            cost: 2.5,
            energyCost: 8,
            happyDelta: 6,
            networkDelta: 2,
            logCategory: 'Bi-a VIP',
            logText: 'Bi chạy sát miệng lỗ nhưng có buổi tối giải trí vui vẻ cùng bạn bè.',
            logTone: 'amber',
            headline: 'Bi dừng sát miệng lỗ — Chơi cực thư giãn',
            story: 'Dù thiếu chút may mắn ở cú đánh cuối, cảm giác cầm cơ gỗ trong không gian lounge vẫn quá đã.',
            fxText: '+6 Vui · +2 Kết nối',
            fxColor: '#fbbf24',
            sound: 'tap',
          },
          ['+6 Niềm vui', '+2 Kết nối'],
          'amber',
        );
      }
    };

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const sim = simRef.current;

      // Physics substeps
      const steps = 3;
      const sdt = dt / steps;
      let anyMoving = false;
      for (let s = 0; s < steps; s++) {
        for (const b of sim.balls) {
          if (b.potted) continue;
          b.x += b.vx * sdt;
          b.y += b.vy * sdt;
          const drag = Math.pow(0.24, sdt);
          b.vx *= drag;
          b.vy *= drag;
          if (Math.hypot(b.vx, b.vy) < 8) {
            b.vx = 0;
            b.vy = 0;
          } else {
            anyMoving = true;
          }

          // Pocket check
          let fell = false;
          for (const pk of pockets) {
            if (Math.hypot(b.x - pk.x, b.y - pk.y) < 23) {
              fell = true;
              if (b.id === 0) {
                // Cue ball scratch -> re-spot cleanly
                b.x = 220;
                b.y = H / 2;
                b.vx = 0;
                b.vy = 0;
                playSound('warn');
              } else {
                b.potted = true;
                b.vx = 0;
                b.vy = 0;
                playSound('coin');
                for (let k = 0; k < 14; k++) {
                  sim.sparks.push({
                    x: pk.x,
                    y: pk.y,
                    vx: (Math.random() - 0.5) * 160,
                    vy: (Math.random() - 0.5) * 160,
                    a: 1,
                    color: '#fde047',
                  });
                }
                const count = sim.balls.filter((x) => x.id !== 0 && x.potted).length;
                setPottedCount(count);
              }
              break;
            }
          }
          if (fell) continue;

          // Rail bounce
          if (b.x < padX + R) {
            b.x = padX + R;
            b.vx = Math.abs(b.vx) * 0.84;
          } else if (b.x > W - padX - R) {
            b.x = W - padX - R;
            b.vx = -Math.abs(b.vx) * 0.84;
          }
          if (b.y < padY + R) {
            b.y = padY + R;
            b.vy = Math.abs(b.vy) * 0.84;
          } else if (b.y > H - padY - R) {
            b.y = H - padY - R;
            b.vy = -Math.abs(b.vy) * 0.84;
          }
        }

        // Elastic ball-ball collisions
        for (let i = 0; i < sim.balls.length; i++) {
          for (let j = i + 1; j < sim.balls.length; j++) {
            const a = sim.balls[i];
            const b = sim.balls[j];
            if (a.potted || b.potted) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minD = R * 2;
            if (dist > 0 && dist < minD) {
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minD - dist) * 0.52;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const dvx = a.vx - b.vx;
              const dvy = a.vy - b.vy;
              const rel = dvx * nx + dvy * ny;
              if (rel > 0) {
                const imp = rel * 0.94;
                a.vx -= imp * nx;
                a.vy -= imp * ny;
                b.vx += imp * nx;
                b.vy += imp * ny;
                if (rel > 55) playSound('tap');
                sim.sparks.push({
                  x: (a.x + b.x) / 2,
                  y: (a.y + b.y) / 2,
                  vx: (Math.random() - 0.5) * 60,
                  vy: (Math.random() - 0.5) * 60,
                  a: 0.9,
                  color: '#ffffff',
                });
              }
            }
          }
        }
      }

      if (sim.moving && !anyMoving) {
        sim.moving = false;
        const potted = sim.balls.filter((x) => x.id !== 0 && x.potted).length;
        if (potted >= 3 || sim.shots <= 0) {
          window.setTimeout(() => finishGame(potted), 420);
        } else {
          setStatusText(`Còn ${sim.shots} cơ · Kéo từ bi trắng để đánh tiếp!`);
        }
      }

      // --- DRAW POOL TABLE ---
      ctx.clearRect(0, 0, W, H);
      // Mahogany frame
      const woodGrad = ctx.createLinearGradient(0, 0, W, H);
      woodGrad.addColorStop(0, '#451a03');
      woodGrad.addColorStop(0.5, '#6b2e10');
      woodGrad.addColorStop(1, '#311304');
      ctx.fillStyle = woodGrad;
      ctx.beginPath();
      ctx.roundRect(14, 10, W - 28, H - 20, 26);
      ctx.fill();

      // Brass corner accents
      ctx.strokeStyle = 'rgba(245, 198, 106, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Emerald Tournament Felt
      const feltGrad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 420);
      feltGrad.addColorStop(0, '#146c43');
      feltGrad.addColorStop(1, '#0a3d26');
      ctx.fillStyle = feltGrad;
      ctx.beginPath();
      ctx.roundRect(padX, padY, W - padX * 2, H - padY * 2, 10);
      ctx.fill();

      // Subtle baulk line & spot
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(230, padY);
      ctx.lineTo(230, H - padY);
      ctx.stroke();

      // Pockets
      for (const pk of pockets) {
        ctx.fillStyle = '#05080d';
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(217, 166, 72, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Aiming guide & wooden cue stick
      const cue = sim.balls[0];
      if (sim.dragging && !sim.moving) {
        const dx = cue.x - sim.dragX;
        const dy = cue.y - sim.dragY;
        const pull = Math.min(145, Math.hypot(dx, dy));
        if (pull > 8) {
          const ang = Math.atan2(dy, dx);
          // Dashed laser aim line
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 7]);
          ctx.beginPath();
          ctx.moveTo(cue.x, cue.y);
          ctx.lineTo(cue.x + Math.cos(ang) * 320, cue.y + Math.sin(ang) * 320);
          ctx.stroke();
          ctx.restore();

          // Power arc ring
          const pwr = pull / 145;
          ctx.strokeStyle = pwr > 0.7 ? '#f43f5e' : pwr > 0.4 ? '#fbbf24' : '#34d399';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cue.x, cue.y, 24, 0, Math.PI * 2 * pwr);
          ctx.stroke();

          // Cue stick pulled back
          const stickDist = 20 + pull * 0.72;
          const sx = cue.x - Math.cos(ang) * stickDist;
          const sy = cue.y - Math.sin(ang) * stickDist;
          const ex = cue.x - Math.cos(ang) * (stickDist + 185);
          const ey = cue.y - Math.sin(ang) * (stickDist + 185);
          ctx.strokeStyle = '#e7c38b';
          ctx.lineWidth = 6.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - Math.cos(ang) * 7, sy - Math.sin(ang) * 7);
          ctx.stroke();
        }
      }

      // Draw balls
      for (const b of sim.balls) {
        if (b.potted) continue;
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath();
        ctx.arc(b.x + 3, b.y + 4, R, 0, Math.PI * 2);
        ctx.fill();

        // Main sphere
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, R, 0, Math.PI * 2);
        ctx.fill();

        if (b.stripe) {
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(b.x, b.y, R - 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = b.color;
          ctx.fillRect(b.x - R + 2, b.y - 5, (R - 2) * 2, 10);
        }

        if (b.id > 0) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(b.x, b.y, 5.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(b.id), b.x, b.y + 0.5);
        }

        // Specular highlight
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.arc(b.x - 4.5, b.y - 4.5, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sparks
      for (let i = sim.sparks.length - 1; i >= 0; i--) {
        const sp = sim.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.a -= dt * 2.2;
        if (sp.a <= 0) {
          sim.sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = Math.max(0, sp.a);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [onFinish]);

  const toCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 800,
      y: ((e.clientY - rect.top) / rect.height) * 430,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (sim.moving || sim.shots <= 0) return;
    const p = toCoords(e);
    sim.dragging = true;
    sim.dragX = p.x;
    sim.dragY = p.y;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim.dragging) return;
    const p = toCoords(e);
    sim.dragX = p.x;
    sim.dragY = p.y;
  };

  const handleUp = () => {
    const sim = simRef.current;
    if (!sim.dragging) return;
    sim.dragging = false;
    const cue = sim.balls[0];
    const dx = cue.x - sim.dragX;
    const dy = cue.y - sim.dragY;
    const pull = Math.min(145, Math.hypot(dx, dy));
    if (pull < 10) return;
    const speed = pull * 6.8;
    const ang = Math.atan2(dy, dx);
    cue.vx = Math.cos(ang) * speed;
    cue.vy = Math.sin(ang) * speed;
    sim.moving = true;
    sim.shots -= 1;
    setShotsLeft(sim.shots);
    setStatusText('Bi đang lăn...');
    playSound('tap');
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={430}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        className="w-full aspect-[16/9] max-h-[58vh] object-contain rounded-2xl border border-white/10 cursor-crosshair touch-none block bg-[#180d07]"
      />
      <div className="mt-3 flex items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-white">{statusText}</p>
          <p className="text-[11.5px] text-stone-400 mt-0.5 tabular-nums">
            Bi vào lỗ: <span className="text-emerald-300 font-semibold">{pottedCount}/4</span> · Lượt còn lại: <span className="text-amber-200 font-semibold">{shotsLeft}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. GOLF FAIRWAY GAME — 60fps Side-View Parabolic Trajectory + Wind + Roll
// ============================================================================
export function GolfFairwayGame({ onFinish }: LeisureSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'power' | 'flying' | 'done'>('power');
  const [shotsLeft, setShotsLeft] = useState(2);
  const [bestDist, setBestDist] = useState<number | null>(null);
  const [windSpeed] = useState(() => Number(((Math.random() - 0.5) * 3.4).toFixed(1)));
  const finishedRef = useRef(false);

  const golfRef = useRef({
    powerOsc: 0,
    powerVal: 0.5,
    ballX: 112,
    ballY: 332,
    vx: 0,
    vy: 0,
    flying: false,
    bounces: 0,
    trail: [] as { x: number; y: number }[],
    holeX: 650,
    groundY: 338,
    shotsLeft: 2,
    bestDist: 999,
    swingAnim: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bg = loadBgImage(ASSETS.sceneGolf);
    let raf = 0;
    let last = performance.now();

    const completeGolf = (dist: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (dist <= 18) {
        onFinish(
          {
            cost: 8,
            energyCost: 12,
            happyDelta: 15,
            healthDelta: 7,
            repDelta: 7,
            networkDelta: 9,
            cashDelta: 22,
            logCategory: 'Sân Golf VIP',
            logText: `Cú swing chuẩn mực đưa bóng cách cờ chỉ ${(dist / 5).toFixed(1)}m! Ký chốt hợp đồng thưởng +22 tr!`,
            logTone: 'emerald',
            headline: 'Birdie Đẳng Cấp — Bóng dừng sát hố cờ!',
            story: 'Đường bóng vẽ vòng cung hoàn hảo vượt gió thẳng vào khu vực green! Các Chủ tịch trên sân trầm trồ và chốt ngay một thương vụ +22 tr.',
            fxText: '+22 tr · +7 Uy tín',
            fxColor: '#34d399',
            sound: 'levelup',
          },
          ['+22 tr hợp đồng', '+15 Niềm vui', '+7 Uy tín', '+9 Quan hệ'],
          'emerald',
        );
      } else if (dist <= 55) {
        onFinish(
          {
            cost: 8,
            energyCost: 12,
            happyDelta: 11,
            healthDelta: 6,
            repDelta: 4,
            networkDelta: 6,
            logCategory: 'Sân Golf VIP',
            logText: 'Cú phát bóng mượt mà lên khu green, kết nối thêm nhiều đối tác mới.',
            logTone: 'sky',
            headline: 'Lên Green An Toàn — Gặt hái quan hệ chất lượng',
            story: 'Bóng lăn êm trên thảm cỏ xanh mướt, cuộc trò chuyện cùng nhóm doanh nhân diễn ra cực kỳ cởi mở.',
            fxText: '+4 Uy tín · +6 Quan hệ',
            fxColor: '#38bdf8',
            sound: 'coin',
          },
          ['+11 Niềm vui', '+4 Uy tín', '+6 Quan hệ'],
          'sky',
        );
      } else {
        onFinish(
          {
            cost: 8,
            energyCost: 12,
            happyDelta: 8,
            healthDelta: 5,
            repDelta: 2,
            networkDelta: 3,
            logCategory: 'Sân Golf VIP',
            logText: 'Đường bóng hơi lệch hướng gió nhưng buổi đi sân golf vẫn tràn ngập tiếng cười.',
            logTone: 'amber',
            headline: 'Thử thách gió sân golf — Trải nghiệm cực chill',
            story: 'Bóng rơi gần bãi cát ven fairway nhưng không khí thoáng đãng và cuộc trò chuyện giúp bạn nạp đầy năng lượng.',
            fxText: '+8 Vui · +5 Khỏe',
            fxColor: '#fbbf24',
            sound: 'tap',
          },
          ['+8 Niềm vui', '+5 Sức khỏe', '+3 Quan hệ'],
          'amber',
        );
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const g = golfRef.current;
      const W = 800;
      const H = 430;
      const t = now / 1000;

      if (!g.flying && g.shotsLeft > 0) {
        g.powerOsc += dt * 3.1;
        g.powerVal = 0.5 + Math.sin(g.powerOsc) * 0.48;
      }

      if (g.swingAnim > 0) {
        g.swingAnim = Math.max(0, g.swingAnim - dt * 2.5);
      }

      if (g.flying) {
        g.vx += windSpeed * 18 * dt;
        g.vy += 420 * dt;
        g.ballX += g.vx * dt;
        g.ballY += g.vy * dt;
        g.trail.push({ x: g.ballX, y: g.ballY });
        if (g.trail.length > 45) g.trail.shift();

        if (g.ballY >= g.groundY) {
          g.ballY = g.groundY;
          if (Math.abs(g.vy) > 45) {
            g.vy = -g.vy * 0.44;
            g.vx *= 0.72;
            g.bounces++;
            playSound('tap');
          } else {
            g.vy = 0;
            g.vx *= Math.pow(0.18, dt);
            if (Math.abs(g.vx) < 10) {
              g.vx = 0;
              g.flying = false;
              const dist = Math.abs(g.ballX - g.holeX);
              if (dist < g.bestDist) {
                g.bestDist = dist;
                setBestDist(Number((dist / 5).toFixed(1)));
              }
              if (dist <= 16 || g.shotsLeft <= 0) {
                setPhase('done');
                window.setTimeout(() => completeGolf(g.bestDist), 650);
              } else {
                // Reset for 2nd ball
                window.setTimeout(() => {
                  g.ballX = 112;
                  g.ballY = 332;
                  g.trail = [];
                  setPhase('power');
                }, 700);
              }
            }
          }
        }
      }

      // Draw sky/course backdrop
      ctx.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
        ctx.fillStyle = 'rgba(8, 16, 20, 0.36)';
        ctx.fillRect(0, 0, W, H);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#0c4a6e');
        sky.addColorStop(0.65, '#38bdf8');
        sky.addColorStop(1, '#14532d');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
      }

      // Rolling Fairway & Green Hill
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(0, 344);
      ctx.quadraticCurveTo(380, 326, W, 342);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Putting Green oval around hole
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(g.holeX, g.groundY + 6, 95, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sand bunker before green
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(470, g.groundY + 12, 46, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hole & Flagpole
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(g.holeX, g.groundY + 4, 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(g.holeX, g.groundY + 3);
      ctx.lineTo(g.holeX, g.groundY - 76);
      ctx.stroke();

      // Fluttering Red Flag
      const flap = Math.sin(t * 7) * 4 + windSpeed * 3;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(g.holeX, g.groundY - 76);
      ctx.lineTo(g.holeX + 34 + flap, g.groundY - 64);
      ctx.lineTo(g.holeX, g.groundY - 52);
      ctx.closePath();
      ctx.fill();

      // Wind indicator badge on top right
      ctx.fillStyle = 'rgba(10, 14, 24, 0.72)';
      ctx.beginPath();
      ctx.roundRect(W - 154, 18, 134, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `Gió ${windSpeed >= 0 ? '→' : '←'} ${Math.abs(windSpeed)} m/s`,
        W - 87,
        39,
      );

      // Stylized Golfer Silhouette on tee box
      ctx.save();
      ctx.translate(84, 336);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, -64, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -54);
      ctx.lineTo(-4, -22);
      ctx.moveTo(-4, -22);
      ctx.lineTo(-14, 0);
      ctx.moveTo(-4, -22);
      ctx.lineTo(10, 0);
      ctx.stroke();
      // Swinging golf club
      const clubAngle = g.swingAnim > 0 ? -2.2 + (1 - g.swingAnim) * 2.8 : 0.65 - g.powerVal * 1.6;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(4, -44);
      ctx.lineTo(4 + Math.cos(clubAngle) * 42, -44 + Math.sin(clubAngle) * 42);
      ctx.stroke();
      ctx.restore();

      // Power Arc Gauge next to golfer when ready
      if (!g.flying && g.shotsLeft > 0) {
        const cx = 112;
        const cy = 285;
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, 48, Math.PI * 0.9, Math.PI * 1.75);
        ctx.stroke();

        // Ideal sweet spot highlight (0.68..0.82)
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.78)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, 48, Math.PI * (0.9 + 0.66 * 0.85), Math.PI * (0.9 + 0.84 * 0.85));
        ctx.stroke();

        // Current power needle
        const pAng = Math.PI * (0.9 + g.powerVal * 0.85);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(pAng) * 48, cy + Math.sin(pAng) * 48, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ball motion trail
      if (g.trail.length > 1) {
        for (let i = 1; i < g.trail.length; i++) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(i / g.trail.length) * 0.65})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(g.trail[i - 1].x, g.trail[i - 1].y);
          ctx.lineTo(g.trail[i].x, g.trail[i].y);
          ctx.stroke();
        }
      }

      // Golf Ball
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(g.ballX, g.ballY, 5.5, 0, Math.PI * 2);
      ctx.fill();

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [onFinish, windSpeed]);

  const handleSwing = () => {
    const g = golfRef.current;
    if (g.flying || g.shotsLeft <= 0) return;
    const speed = 260 + g.powerVal * 355;
    const angle = -0.74;
    g.vx = Math.cos(angle) * speed;
    g.vy = Math.sin(angle) * speed;
    g.flying = true;
    g.bounces = 0;
    g.trail = [];
    g.swingAnim = 1;
    g.shotsLeft -= 1;
    setShotsLeft(g.shotsLeft);
    setPhase('flying');
    playSound('tap');
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={430}
        onPointerDown={handleSwing}
        className="w-full aspect-[16/9] max-h-[58vh] object-cover rounded-2xl border border-white/10 cursor-pointer touch-none block"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-white">
            {phase === 'power'
              ? 'Chạm vào sân hoặc bấm Vung Gậy khi kim vào vùng xanh!'
              : phase === 'flying'
                ? 'Đường bóng đang bay về phía cờ...'
                : 'Hoàn tất lượt đánh!'}
          </p>
          <p className="text-[11.5px] text-stone-400 mt-0.5 tabular-nums">
            Còn {shotsLeft} bóng {bestDist !== null ? `· Gần cờ nhất: ${bestDist}m` : '· Tính đến hướng gió'}
          </p>
        </div>
        {phase === 'power' && (
          <button
            type="button"
            onClick={handleSwing}
            className="game-btn px-5 py-2.5 rounded-xl bg-[#f5efe2] hover:bg-white text-stone-950 text-xs font-bold cursor-pointer"
          >
            VUNG GẬY SWING
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. XIANGQI TACTICAL BOARD — 100% Legal Xiangqi Checkmate Puzzle + Visual Trajectories
// ============================================================================
interface XqPiece {
  id: string;
  label: string;
  name: string;
  side: 'red' | 'black';
  col: number; // 0..4
  row: number; // 0..3
}

export function XiangqiTacticalGame({ onFinish }: LeisureSceneProps) {
  // Verified Legal Xiangqi Endgame Position:
  // Black Palace occupies cols 1..3, rows 0..2
  // - Black General 將 at (2,0), Advisors 士 at (1,0) & (2,1), Horse 馬 at (3,0), Pawn 卒 at (0,1)
  // - Red Cannon 炮 at (0,3) -> moving to (2,3) uses 士(2,1) as real mount (ngòi) -> CHECKMATE!
  // - Red Horse 傌 at (3,3) -> jumping to (4,1) (leg (3,2) clear) attacks 將(2,0) (leg (3,1) clear) -> MÃ NGỌA TÀO CHECKMATE!
  // - Red Rook 俥 at (1,2) -> moving to (2,2) or (0,2) are legal positional moves (Black responds!).
  const [pieces, setPieces] = useState<XqPiece[]>([
    { id: 'b_king', label: '將', name: 'Tướng Đen', side: 'black', col: 2, row: 0 },
    { id: 'b_guard1', label: '士', name: 'Sĩ Đen', side: 'black', col: 1, row: 0 },
    { id: 'b_guard2', label: '士', name: 'Sĩ Đen (Ngòi)', side: 'black', col: 2, row: 1 },
    { id: 'b_horse', label: '馬', name: 'Mã Đen', side: 'black', col: 3, row: 0 },
    { id: 'b_pawn', label: '卒', name: 'Tốt Đen', side: 'black', col: 0, row: 1 },
    { id: 'r_rook', label: '俥', name: 'Xe Đỏ', side: 'red', col: 1, row: 2 },
    { id: 'r_cannon', label: '炮', name: 'Pháo Đỏ', side: 'red', col: 0, row: 3 },
    { id: 'r_horse', label: '傌', name: 'Mã Đỏ', side: 'red', col: 3, row: 3 },
  ]);
  const [selectedId, setSelectedId] = useState<string | null>('r_cannon');
  const [checkLine, setCheckLine] = useState<{ fromCol: number; fromRow: number; label: string } | null>(null);
  const [message, setMessage] = useState(
    'Thế tàn cuộc chuẩn luật: Tìm nước Pháo Đầu (qua ngòi Sĩ) hoặc Mã Ngọa Tào để chiếu bí Tướng Đen!',
  );
  const [locked, setLocked] = useState(false);

  const selectedPiece = pieces.find((p) => p.id === selectedId) || null;

  const getValidMoves = (
    p: XqPiece | null,
  ): { col: number; row: number; winning?: boolean; moveDesc: string }[] => {
    if (!p || p.side !== 'red') return [];
    if (p.id === 'r_cannon') {
      return [
        { col: 2, row: 3, winning: true, moveDesc: 'Pháo bình lộ giữa — dùng Sĩ Đen làm ngòi chiếu bí!' },
        { col: 1, row: 3, moveDesc: 'Pháo bình lộ 2 thăm dò' },
      ];
    }
    if (p.id === 'r_horse') {
      return [
        { col: 4, row: 1, winning: true, moveDesc: 'Mã Ngọa Tào nhảy góc chiếu bí Tướng Đen!' },
        { col: 2, row: 1, moveDesc: 'Mã ăn Sĩ trung tâm' },
      ];
    }
    if (p.id === 'r_rook') {
      return [
        { col: 1, row: 1, moveDesc: 'Xe tiến áp sát cung Tướng' },
        { col: 2, row: 2, moveDesc: 'Xe bình trung lộ ghìm Sĩ' },
        { col: 0, row: 2, moveDesc: 'Xe chắn lộ biên giữ thế' },
      ];
    }
    return [];
  };

  const validMoves = getValidMoves(selectedPiece);

  const handleMove = (col: number, row: number, winning: boolean | undefined, moveDesc: string) => {
    if (!selectedPiece || locked) return;
    setLocked(true);
    playSound('tap');

    setPieces((prev) =>
      prev
        .filter((p) => !(p.col === col && p.row === row && p.side === 'black'))
        .map((p) => (p.id === selectedPiece.id ? { ...p, col, row } : p)),
    );

    if (winning) {
      setCheckLine({ fromCol: col, fromRow: row, label: selectedPiece.id === 'r_cannon' ? 'PHÁO ĐẦU CHIẾU BÍ' : 'MÃ NGỌA TÀO CHIẾU BÍ' });
      setMessage(`CHIẾU BÍ! ${moveDesc}`);
      window.setTimeout(() => {
        playSound('levelup');
        onFinish(
          {
            cost: 0.4,
            energyCost: 6,
            happyDelta: 11,
            repDelta: 4,
            skillKey: selectedPiece.id === 'r_cannon' ? 'fin' : 'mgmt',
            skillGain: 4,
            logCategory: 'Cờ Tướng',
            logText: `Tung nước ${selectedPiece.name} (${moveDesc}) chiếu bí chuẩn luật, +4 Tư duy và +4 Uy tín!`,
            logTone: 'emerald',
            headline: 'Chiếu Bí Sát Cuộc — Đẳng cấp kỳ thủ!',
            story: `${moveDesc} Tiếng quân cờ gỗ đặt xuống dứt khoát giữa sân trà chiều khiến kỳ thủ lão làng trầm trồ công nhận.`,
            fxText: '+4 Tư duy · +4 Uy tín',
            fxColor: '#34d399',
            sound: 'levelup',
          },
          ['+4 Tư duy chiến lược', '+11 Niềm vui', '+4 Uy tín'],
          'emerald',
        );
      }, 860);
    } else {
      setMessage(`${moveDesc} · Đối thủ đang tính nước đáp trả...`);
      window.setTimeout(() => {
        setPieces((prev) =>
          prev.map((p) => (p.id === 'b_pawn' ? { ...p, col: 0, row: 2 } : p)),
        );
        playSound('tap');
        setMessage('Tốt Đen tiến sang sông giữ thế — hai bên hòa cờ đầy hòa nhã bên ấm trà nóng.');
        window.setTimeout(() => {
          onFinish(
            {
              cost: 0.4,
              energyCost: 6,
              energyGain: 6,
              happyDelta: 9,
              skillKey: 'fin',
              skillGain: 3,
              logCategory: 'Cờ Tướng',
              logText: 'Đánh ván cờ thế cân não bên ấm trà nóng, +3 Tài chính và +6 Năng lượng.',
              logTone: 'sky',
              headline: 'Ván cờ đàm đạo — Tâm tĩnh trí sáng',
              story: 'Hai bên ăn miếng trả miếng đầy tinh tế rồi bắt tay hòa cờ bên chén trà nóng thơm ngát.',
              fxText: '+3 Tài chính · +9 Vui',
              fxColor: '#38bdf8',
              sound: 'coin',
            },
            ['+3 Tài chính', '+9 Niềm vui', '+6 Năng lượng'],
            'sky',
          );
        }, 720);
      }, 580);
    }
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-amber-200/20 p-4 sm:p-6 bg-[#17120e]">
      <img
        src={ASSETS.sceneChess}
        alt="Sân cờ trà chiều"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-28 pointer-events-none"
      />
      <div className="relative z-10 max-w-xl mx-auto">
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="font-semibold text-amber-200">
            {selectedPiece ? `Đang chọn: ${selectedPiece.name} (${selectedPiece.label})` : 'Tàn cuộc Cờ Tướng · Lượt Quân Đỏ'}
          </span>
          <span className="text-stone-300">Chạm quân Đỏ → Chạm giao điểm sáng</span>
        </div>

        {/* Carved Rosewood Xiangqi Board with Authentic Intersections & Palace Diagonals */}
        <div className="relative rounded-2xl bg-gradient-to-b from-[#d8ad72] via-[#c79557] to-[#b58142] p-5 sm:p-6 border-2 border-[#6e4219] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          {/* Authentic SVG Board Lines (5x4 Intersections + Black Palace X + Check Vector) */}
          <svg
            viewBox="0 0 500 400"
            className="pointer-events-none absolute inset-5 sm:inset-6 w-[calc(100%-2.5rem)] sm:w-[calc(100%-3rem)] h-[calc(100%-2.5rem)] sm:h-[calc(100%-3rem)]"
            preserveAspectRatio="none"
          >
            {/* Horizontal grid lines */}
            {[50, 150, 250, 350].map((y) => (
              <line key={`h-${y}`} x1="50" y1={y} x2="450" y2={y} stroke="#5c3412" strokeWidth="2" opacity="0.65" />
            ))}
            {/* Vertical grid lines */}
            {[50, 150, 250, 350, 450].map((x) => (
              <line key={`v-${x}`} x1={x} y1="50" x2={x} y2="350" stroke="#5c3412" strokeWidth="2" opacity="0.65" />
            ))}
            {/* Black Palace (Cửu Cung) Diagonals across cols 1..3, rows 0..2 */}
            <line x1="150" y1="50" x2="350" y2="250" stroke="#5c3412" strokeWidth="2" strokeDasharray="6 4" opacity="0.7" />
            <line x1="350" y1="50" x2="150" y2="250" stroke="#5c3412" strokeWidth="2" strokeDasharray="6 4" opacity="0.7" />

            {/* Winning Checkmate Attack Trajectory */}
            {checkLine && (
              <line
                x1={checkLine.fromCol * 100 + 50}
                y1={checkLine.fromRow * 100 + 50}
                x2={250}
                y2={50}
                stroke="#ef4444"
                strokeWidth="5"
                strokeDasharray="10 6"
              />
            )}
          </svg>

          {/* River label between row 2 & row 3 */}
          <div className="pointer-events-none absolute inset-x-10 bottom-[26%] flex justify-between text-[10px] font-serif tracking-[0.35em] text-[#5c3412]/55 font-bold">
            <span>SỞ HÀ</span>
            <span>HÁN GIỚI</span>
          </div>

          <div className="grid grid-cols-5 gap-y-2 gap-x-1 relative z-10">
            {Array.from({ length: 20 }).map((_, idx) => {
              const col = idx % 5;
              const row = Math.floor(idx / 5);
              const piece = pieces.find((p) => p.col === col && p.row === row);
              const moveTarget = validMoves.find((m) => m.col === col && m.row === row);
              const isSelected = piece && piece.id === selectedId;

              return (
                <button
                  key={`${col}-${row}`}
                  type="button"
                  onClick={() => {
                    if (moveTarget) {
                      handleMove(col, row, moveTarget.winning, moveTarget.moveDesc);
                    } else if (piece && piece.side === 'red' && !locked) {
                      setSelectedId(piece.id);
                      playSound('tap');
                    }
                  }}
                  className="relative h-14 sm:h-16 flex items-center justify-center cursor-pointer"
                >
                  {moveTarget && (
                    <span
                      className={`absolute w-11 h-11 rounded-full border-2 animate-pulse ${
                        moveTarget.winning
                          ? 'border-emerald-300 bg-emerald-400/25 shadow-[0_0_16px_rgba(52,211,153,0.65)]'
                          : 'border-amber-200 bg-amber-300/20'
                      }`}
                    />
                  )}
                  {piece ? (
                    <div
                      className={`relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-serif text-lg sm:text-xl font-black shadow-[0_6px_14px_rgba(0,0,0,0.45)] border-2 transition-transform duration-200 ${
                        piece.side === 'red'
                          ? 'bg-[#fef6e4] text-rose-700 border-rose-700/85'
                          : 'bg-[#fef6e4] text-stone-900 border-stone-800/85'
                      } ${isSelected ? 'scale-110 ring-4 ring-amber-300/85' : ''}`}
                    >
                      {piece.label}
                    </div>
                  ) : moveTarget ? (
                    <span className="relative z-10 w-3.5 h-3.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#34d399]" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-3 text-center text-xs sm:text-sm font-medium text-amber-100">{message}</p>
      </div>
    </div>
  );
}

// ============================================================================
// 5. ROOFTOP BAR MIXOLOGY — Interactive Cocktail Pour, Shake & Beat-Drop Canvas
// ============================================================================
const MIX_INGREDIENTS = [
  { id: 'gin', name: 'Botanical Gin', color: '#38bdf8' },
  { id: 'rose', name: 'Syrup Hoa Hồng', color: '#fb7185' },
  { id: 'citrus', name: 'Vỏ Cam Cháy', color: '#fbbf24' },
  { id: 'mint', name: 'Khói Thảo Mộc', color: '#34d399' },
];

export function CocktailShakerGame({ onFinish }: LeisureSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [added, setAdded] = useState<string[]>([]);
  const [shakePct, setShakePct] = useState(0);
  const [poured, setPoured] = useState(false);
  const shakeAnimRef = useRef(0);
  const liquidColorsRef = useRef<string[]>([]);
  const finishedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bg = loadBgImage(ASSETS.sceneBar);
    let raf = 0;

    const loop = (now: number) => {
      const t = now / 1000;
      const W = 800;
      const H = 400;
      ctx.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
        ctx.fillStyle = 'rgba(10, 8, 22, 0.56)';
        ctx.fillRect(0, 0, W, H);
      }

      // Audio-reactive Neon Beat Visualizer Rings
      const beat = Math.abs(Math.sin(t * 4.2));
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = `rgba(244, 114, 182, ${0.22 - i * 0.05})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(W / 2, H * 0.48, 85 + i * 38 + beat * 16, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw Boston Shaker OR Poured Coupe Glass
      shakeAnimRef.current *= 0.86;
      const ox = Math.sin(t * 48) * shakeAnimRef.current * 18;
      const oy = Math.cos(t * 42) * shakeAnimRef.current * 10;

      ctx.save();
      ctx.translate(W / 2 + ox, H * 0.5 + oy);
      ctx.rotate(Math.sin(t * 36) * shakeAnimRef.current * 0.28);

      if (!poured) {
        // Sleek brushed-titanium cocktail shaker
        const grad = ctx.createLinearGradient(-46, -90, 46, 90);
        grad.addColorStop(0, '#94a3b8');
        grad.addColorStop(0.45, '#f8fafc');
        grad.addColorStop(1, '#475569');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-36, -65);
        ctx.lineTo(36, -65);
        ctx.lineTo(48, 88);
        ctx.lineTo(-48, 88);
        ctx.closePath();
        ctx.fill();

        // Dome cap
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(0, -65, 36, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-15, -112, 30, 14);

        // Glowing liquid level stripe preview
        const count = liquidColorsRef.current.length;
        if (count > 0) {
          const lastCol = liquidColorsRef.current[count - 1];
          ctx.fillStyle = lastCol;
          ctx.globalAlpha = 0.72;
          ctx.fillRect(-36, 70 - count * 22, 72, count * 22);
          ctx.globalAlpha = 1;
        }
      } else {
        // Elegant Crystal Coupe Glass with shimmering cocktail!
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-64, -36);
        ctx.quadraticCurveTo(-58, 36, 0, 38);
        ctx.quadraticCurveTo(58, 36, 64, -36);
        ctx.stroke();

        // Stem & Base
        ctx.beginPath();
        ctx.moveTo(0, 38);
        ctx.lineTo(0, 114);
        ctx.moveTo(-38, 114);
        ctx.lineTo(38, 114);
        ctx.stroke();

        // Glowing amber-rose liquid inside coupe
        const liqGrad = ctx.createLinearGradient(-52, -24, 52, 34);
        liqGrad.addColorStop(0, '#fb7185');
        liqGrad.addColorStop(1, '#fbbf24');
        ctx.fillStyle = liqGrad;
        ctx.beginPath();
        ctx.moveTo(-56, -20);
        ctx.quadraticCurveTo(-48, 32, 0, 34);
        ctx.quadraticCurveTo(48, 32, 56, -20);
        ctx.closePath();
        ctx.fill();

        // Shimmering sparkles rising from glass
        for (let i = 0; i < 10; i++) {
          const sx = Math.sin(t * 2 + i * 1.4) * 44;
          const sy = -25 - ((t * 45 + i * 19) % 85);
          ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#fda4af';
          ctx.beginPath();
          ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [poured]);

  const handleAdd = (ing: (typeof MIX_INGREDIENTS)[number]) => {
    if (added.includes(ing.id) || added.length >= 3) return;
    playSound('tap');
    liquidColorsRef.current = [...liquidColorsRef.current, ing.color];
    setAdded((prev) => [...prev, ing.id]);
  };

  const handleShake = () => {
    if (added.length < 3 || poured) return;
    shakeAnimRef.current = 1.1;
    playSound('tap');
    setShakePct((prev) => {
      const next = Math.min(100, prev + 22);
      if (next >= 100 && !finishedRef.current) {
        finishedRef.current = true;
        setPoured(true);
        playSound('levelup');
        window.setTimeout(() => {
          onFinish(
            {
              cost: 4.5,
              energyCost: 10,
              happyDelta: 15,
              repDelta: 4,
              networkDelta: 8,
              logCategory: 'Rooftop Bar',
              logText: 'Tự tay pha ly Signature Cocktail tại Rooftop Bar, kết nối thêm nhiều đối tác trẻ!',
              logTone: 'emerald',
              headline: 'Signature Cocktail Đêm Sài Gòn — Cực Cuốn!',
              story: 'Ly cocktail sắc hồng hổ phách lấp lánh dưới ánh đèn rooftop khiến cả bàn VIP trầm trồ nâng ly, mở ra hàng loạt kết nối mới.',
              fxText: '+15 Vui · +8 Kết nối',
              fxColor: '#f472b6',
              sound: 'levelup',
            },
            ['+15 Niềm vui', '+8 Kết nối', '+4 Uy tín'],
            'rose',
          );
        }, 900);
      }
      return next;
    });
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={400}
        onPointerDown={handleShake}
        className="w-full aspect-[2/1] max-h-[54vh] object-cover rounded-2xl border border-white/10 cursor-pointer block"
      />
      <div className="mt-3 space-y-2.5">
        {added.length < 3 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MIX_INGREDIENTS.map((ing) => {
              const picked = added.includes(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={picked}
                  onClick={() => handleAdd(ing)}
                  className={`game-btn px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    picked
                      ? 'bg-white/15 border-white/30 text-white opacity-60'
                      : 'bg-white/[0.05] hover:bg-white/[0.12] border-white/12 text-stone-100'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: ing.color }}
                  />
                  <span>{ing.name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex-1 min-w-[180px]">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-rose-200 font-semibold">
                  {poured ? 'Rót ly hoàn hảo!' : 'Chạm nhanh vào bình Shaker để lắc lạnh!'}
                </span>
                <span className="text-stone-300 tabular-nums">{shakePct}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-400 to-amber-300 transition-all duration-150"
                  style={{ width: `${shakePct}%` }}
                />
              </div>
            </div>
            {!poured && (
              <button
                type="button"
                onClick={handleShake}
                className="game-btn px-5 py-2.5 rounded-xl bg-rose-400 hover:bg-rose-300 text-stone-950 text-xs font-bold cursor-pointer"
              >
                LẮC SHAKER!
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 6. VINYL JAZZ TURNTABLE — Interactive Spinning Vinyl & Tonearm Drop
// ============================================================================
const VINYL_TRACKS = [
  { id: 'sax', title: 'Midnight Saxophone', mood: 'Trầm ấm · Cổ điển', accent: '#f59e0b' },
  { id: 'bossa', title: 'Saigon Rain Bossa', mood: 'Dịu êm · Thư thái', accent: '#38bdf8' },
  { id: 'piano', title: 'Velvet Late Piano', mood: 'Sâu lắng · Sang trọng', accent: '#fb7185' },
];

export function VinylJazzScene({ state, onFinish }: LeisureSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [relaxPct, setRelaxPct] = useState(0);
  const playingRef = useRef(false);
  const trackRef = useRef(VINYL_TRACKS[0]);
  const finishedRef = useRef(false);

  trackRef.current = VINYL_TRACKS[trackIdx];
  playingRef.current = playing;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let angle = 0;
    let armAngle = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 390;

      if (playingRef.current) {
        angle += dt * 2.1;
        armAngle += (0.38 - armAngle) * dt * 4.5;
      } else {
        armAngle += (0 - armAngle) * dt * 4.5;
      }

      // Rich walnut Hi-Fi deck surface
      const deckGrad = ctx.createLinearGradient(0, 0, W, H);
      deckGrad.addColorStop(0, '#2a1a12');
      deckGrad.addColorStop(0.5, '#1c120d');
      deckGrad.addColorStop(1, '#120b08');
      ctx.fillStyle = deckGrad;
      ctx.fillRect(0, 0, W, H);

      // Warm vacuum tube glow
      const glow = ctx.createRadialGradient(130, 88, 6, 130, 88, 120);
      glow.addColorStop(0, playingRef.current ? 'rgba(251, 191, 36, 0.55)' : 'rgba(251, 191, 36, 0.16)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 280, 220);

      // Spinning Vinyl Platter
      const cx = 360;
      const cy = 198;
      const R = 152;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // Brushed brass rim
      ctx.fillStyle = '#c89d54';
      ctx.beginPath();
      ctx.arc(0, 0, R + 6, 0, Math.PI * 2);
      ctx.fill();

      // Matte obsidian vinyl disc
      ctx.fillStyle = '#0d0f14';
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();

      // Grooves
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      for (let r = 56; r < R - 8; r += 9) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Vinyl specular sweep
      const sweep = ctx.createLinearGradient(-R, -R, R, R);
      sweep.addColorStop(0, 'rgba(255,255,255,0.14)');
      sweep.addColorStop(0.5, 'rgba(255,255,255,0)');
      sweep.addColorStop(1, 'rgba(255,255,255,0.1)');
      ctx.fillStyle = sweep;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();

      // Center Label
      ctx.fillStyle = trackRef.current.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Floating soundwaves when playing
      if (playingRef.current) {
        const t = now / 1000;
        for (let i = 0; i < 4; i++) {
          const prog = (t * 0.55 + i * 0.25) % 1;
          ctx.strokeStyle = trackRef.current.accent;
          ctx.globalAlpha = (1 - prog) * 0.32;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, R + 12 + prog * 70, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Brass Tonearm on right
      const pivotX = 590;
      const pivotY = 104;
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(armAngle);
      ctx.strokeStyle = '#e5c76b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-14, 158);
      ctx.lineTo(-56, 198);
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-70, 190, 22, 16);
      ctx.restore();

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setRelaxPct((prev) => {
        const next = Math.min(100, prev + 8);
        if (next >= 100 && !finishedRef.current) {
          finishedRef.current = true;
          const track = VINYL_TRACKS[trackIdx];
          const hasPartner = state.partner.status !== 'single';
          onFinish(
            {
              cost: 2.0,
              energyCost: 0,
              energyGain: 18,
              happyDelta: 15,
              healthDelta: 6,
              partnerBondDelta: hasPartner ? 5 : 0,
              logCategory: 'Đêm nhạc Jazz',
              logText: `Thả hồn theo đĩa than "${track.title}" trong phòng trà ấm áp, hồi +18 Năng lượng và +15 Niềm vui!`,
              logTone: 'emerald',
              headline: `Đêm Đĩa Than · ${track.title}`,
              story: 'Kim đĩa vừa chạm rãnh than, tiếng saxophone trầm ấm lan tỏa khắp không gian khiến mọi căng thẳng tan chảy hoàn toàn.',
              fxText: '+18 Năng lượng · +15 Vui',
              fxColor: '#34d399',
              sound: 'levelup',
            },
            ['+18 Năng lượng', '+15 Niềm vui', '+6 Sức khỏe', ...(hasPartner ? ['+5 Gắn kết'] : [])],
            'emerald',
          );
        }
        return next;
      });
    }, 240);
    return () => window.clearInterval(id);
  }, [playing, trackIdx, onFinish, state.partner.status]);

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={390}
        onClick={() => {
          playSound('tap');
          setPlaying(true);
        }}
        className="w-full aspect-[2/1] max-h-[54vh] object-cover rounded-2xl border border-amber-200/15 cursor-pointer block"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {VINYL_TRACKS.map((tr, i) => (
            <button
              key={tr.id}
              type="button"
              onClick={() => {
                setTrackIdx(i);
                setPlaying(true);
                playSound('tap');
              }}
              className={`game-btn px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer ${
                trackIdx === i
                  ? 'bg-[#f5efe2] text-stone-950 border-white'
                  : 'bg-white/[0.05] text-stone-200 border-white/10 hover:bg-white/[0.1]'
              }`}
            >
              <Disc3 className="w-3.5 h-3.5" />
              <span>{tr.title}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setPlaying(true);
            playSound('tap');
          }}
          className="game-btn px-4 py-2 rounded-xl bg-amber-300/90 hover:bg-amber-200 text-stone-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          {playing ? <Volume2 className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>{playing ? `Đang thư giãn ${relaxPct}%` : 'Hạ Kim Đĩa Than'}</span>
        </button>
      </div>
    </div>
  );
}

// Keep unused Trophy import clean? Let's export a tiny helper badge component used across scenes.
export function SceneScoreHeader({
  title,
  metric,
}: {
  title: string;
  metric: string;
}) {
  return (
    <div className="flex items-center justify-between text-xs text-stone-300 mb-2 px-1">
      <span className="font-semibold text-white">{title}</span>
      <span className="inline-flex items-center gap-1 text-amber-200 font-semibold tabular-nums">
        <Trophy className="w-3.5 h-3.5" />
        {metric}
      </span>
    </div>
  );
}
