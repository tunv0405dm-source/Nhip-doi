import { useEffect, useRef, useState } from 'react';
import { Coffee, Flame, Heart, Sparkles, Utensils, Wine } from 'lucide-react';
import { ASSETS } from '../../data/catalogs';
import type { GameState } from '../../types/game';
import { playSound } from '../../utils/audio';
import { HERO_OUTFIT_SPRITES } from '../../utils/presentation';
import { ChromaSprite } from '../ChromaSprite';
import type { SceneCompletionHandler } from './LeisureCanvasGames';

interface SocialSceneProps {
  state: GameState;
  onFinish: SceneCompletionHandler;
}

// ============================================================================
// 1. PICKLEBALL RALLY GAME (rel_friends_sport) — Real 60fps 2D Court Rally!
// ============================================================================
export function PickleballRallyGame({ onFinish }: SocialSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rally, setRally] = useState(0);
  const [hint, setHint] = useState('Di chuyển chuột / ngón tay theo chiều ngang để đỡ bóng Pickleball!');
  const finishedRef = useRef(false);

  const courtRef = useRef({
    playerX: 400,
    botX: 400,
    ballX: 400,
    ballY: 160,
    vx: 195,
    vy: 245,
    rally: 0,
    misses: 0,
    sparks: [] as { x: number; y: number; vx: number; vy: number; a: number }[],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const finishMatch = (won: boolean, rallies: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(
        {
          cost: 1,
          energyCost: 8,
          happyDelta: won ? 13 : 9,
          healthDelta: won ? 10 : 8,
          friendBondDelta: won ? 12 : 9,
          networkDelta: won ? 4 : 3,
          repDelta: won ? 3 : 1,
          logCategory: 'Pickleball & Thể thao',
          logText: won
            ? `Đánh loạt rally ${rallies} pha cực cháy trên sân Pickleball cùng hội bạn (+12 Thân thiết, +10 Sức khỏe)!`
            : `Giao lưu Pickleball đầy tiếng cười cùng hội bạn (+9 Thân thiết, +8 Sức khỏe).`,
          logTone: 'emerald',
          headline: won ? `Cú Smash Đỉnh Cao — ${rallies} pha Rally liên hoàn!` : 'Trận Pickleball Đầy Tiếng Cười!',
          story: won
            ? 'Nhịp vợt chuẩn xác đến từng centimet khiến cả sân vỗ tay rào rào, sức khỏe và tình bạn đều thăng hoa!'
            : 'Mồ hôi thấm áo nhưng tiếng cười giòn tan cùng hội bạn thân làm tan biến mọi căng thẳng.',
          fxText: won ? '+12 Bạn bè · +10 Sức khỏe' : '+9 Bạn bè · +8 Sức khỏe',
          fxColor: '#34d399',
          sound: won ? 'levelup' : 'coin',
        },
        won
          ? ['+12 Thân thiết bạn bè', '+10 Sức khỏe', '+13 Niềm vui', '+4 Đối tác']
          : ['+9 Thân thiết bạn bè', '+8 Sức khỏe', '+9 Niềm vui', '+3 Đối tác'],
        won ? 'emerald' : 'sky',
      );
    };

    const loop = (now: number) => {
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 420;
      const c = courtRef.current;

      c.botX += (c.ballX - c.botX) * dt * 4.4;
      c.botX = Math.max(120, Math.min(W - 120, c.botX));

      c.ballX += c.vx * dt;
      c.ballY += c.vy * dt;

      if (c.ballX < 84 || c.ballX > W - 84) {
        c.vx *= -1;
        c.ballX = Math.max(84, Math.min(W - 84, c.ballX));
      }

      if (c.ballY <= 72 && c.vy < 0 && Math.abs(c.ballX - c.botX) < 72) {
        c.vy = Math.abs(c.vy) * 1.03;
        c.vx += (c.ballX - c.botX) * 2.1;
        playSound('tap');
      }

      if (c.ballY >= H - 68 && c.vy > 0 && Math.abs(c.ballX - c.playerX) < 76) {
        c.vy = -Math.min(440, Math.abs(c.vy) * 1.06);
        c.vx = Math.max(-340, Math.min(340, c.vx + (c.ballX - c.playerX) * 3.6));
        c.rally += 1;
        setRally(c.rally);
        playSound('coin');
        for (let i = 0; i < 10; i++) {
          c.sparks.push({
            x: c.ballX,
            y: H - 68,
            vx: (Math.random() - 0.5) * 160,
            vy: -60 - Math.random() * 120,
            a: 1,
          });
        }
        if (c.rally >= 5) {
          setHint('Loạt rally 5 pha đỉnh cao! Chiến thắng giòn giã!');
          window.setTimeout(() => finishMatch(true, c.rally), 450);
        }
      }

      if (c.ballY > H + 12) {
        c.misses += 1;
        playSound('warn');
        if (c.misses >= 2) {
          finishMatch(c.rally >= 3, c.rally);
        } else {
          c.ballX = 400;
          c.ballY = 140;
          c.vx = (Math.random() > 0.5 ? 1 : -1) * 185;
          c.vy = 235;
          setHint('Bóng mới! Đỡ đủ 5 pha để thắng set nhé!');
        }
      } else if (c.ballY < 20) {
        c.vy = Math.abs(c.vy);
      }

      ctx.fillStyle = '#0f3d56';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(72, 30, W - 144, H - 60);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(72, H / 2 - 54, W - 144, 108);

      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 3;
      ctx.strokeRect(72, 30, W - 144, H - 60);
      ctx.beginPath();
      ctx.moveTo(72, H / 2 - 54);
      ctx.lineTo(W - 72, H / 2 - 54);
      ctx.moveTo(72, H / 2 + 54);
      ctx.lineTo(W - 72, H / 2 + 54);
      ctx.moveTo(W / 2, 30);
      ctx.lineTo(W / 2, H / 2 - 54);
      ctx.moveTo(W / 2, H / 2 + 54);
      ctx.lineTo(W / 2, H - 30);
      ctx.stroke();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(64, H / 2);
      ctx.lineTo(W - 64, H / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.roundRect(c.botX - 54, 52, 108, 16, 8);
      ctx.fill();

      ctx.fillStyle = '#f5efe2';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(c.playerX - 60, H - 64, 120, 18, 9);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#bef264';
      ctx.beginPath();
      ctx.arc(c.ballX, c.ballY, 10, 0, Math.PI * 2);
      ctx.fill();

      for (let i = c.sparks.length - 1; i >= 0; i--) {
        const sp = c.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.a -= dt * 2.1;
        if (sp.a <= 0) {
          c.sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(254, 240, 138, ${sp.a})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [onFinish]);

  const movePaddle = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    courtRef.current.playerX = Math.max(132, Math.min(668, x));
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={420}
        onPointerMove={movePaddle}
        onPointerDown={movePaddle}
        className="w-full aspect-[16/9] max-h-[56vh] object-contain rounded-2xl border border-white/10 cursor-ew-resize touch-none block bg-[#0f3d56]"
      />
      <div className="mt-3 flex items-center justify-between text-xs px-1">
        <span className="font-semibold text-white">{hint}</span>
        <span className="text-emerald-300 font-bold tabular-nums">Rally: {rally}/5</span>
      </div>
    </div>
  );
}

// ============================================================================
// 2. SIZZLING BBQ GRILL GAME (rel_friends_bbq) — Tap Skewers in Golden Zone!
// ============================================================================
export function BbqGrillGame({ state, onFinish }: SocialSceneProps) {
  const [skewers, setSkewers] = useState([
    { id: 0, name: 'Bò Wagyu nướng đá', cook: 18, flipped: false },
    { id: 1, name: 'Tôm hùm bơ tỏi', cook: 42, flipped: false },
    { id: 2, name: 'Sườn cừu thảo mộc', cook: 8, flipped: false },
    { id: 3, name: 'Hào nướng phô mai', cook: 28, flipped: false },
  ]);
  const finishedRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSkewers((prev) =>
        prev.map((sk) =>
          sk.flipped ? sk : { ...sk, cook: sk.cook >= 100 ? 15 : sk.cook + 4.5 },
        ),
      );
    }, 130);
    return () => window.clearInterval(id);
  }, []);

  const handleFlip = (idx: number) => {
    setSkewers((prev) => {
      const target = prev[idx];
      if (!target || target.flipped) return prev;
      const golden = target.cook >= 55 && target.cook <= 92;
      if (!golden) {
        playSound('warn');
        return prev;
      }
      playSound('coin');
      const next = prev.map((sk, i) => (i === idx ? { ...sk, flipped: true, cook: 100 } : sk));
      if (next.every((x) => x.flipped) && !finishedRef.current) {
        finishedRef.current = true;
        const hasPartner = state.partner.status !== 'single';
        window.setTimeout(() => {
          onFinish(
            {
              cost: 2.5,
              energyCost: 6,
              energyGain: 10,
              happyDelta: 15,
              friendBondDelta: 13,
              networkDelta: 6,
              repDelta: 3,
              partnerBondDelta: hasPartner ? 5 : 0,
              logCategory: 'Tiệc nướng BBQ',
              logText: 'Đứng bếp nướng BBQ vàng rụm cho cả hội bạn thân (+13 Thân thiết, +15 Niềm vui)!',
              logTone: 'emerald',
              headline: 'Tiệc BBQ Sân Vườn — Vàng Rụm Đỉnh Cao!',
              story: 'Từng xiên Wagyu và tôm hùm bơ tỏi chín tới hoàn hảo tỏa khói thơm lừng. Cả hội nâng ly chúc mừng không ngớt!',
              fxText: '+13 Bạn bè · +15 Vui',
              fxColor: '#fbbf24',
              sound: 'levelup',
            },
            ['+13 Thân thiết bạn bè', '+15 Niềm vui', '+10 Năng lượng', '+6 Đối tác'],
            'amber',
          );
        }, 550);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3 select-none">
      <div className="relative rounded-2xl overflow-hidden border border-amber-400/25 p-5 sm:p-6 bg-gradient-to-b from-[#1f120d] via-[#2b140c] to-[#1a0b07]">
        <div
          className="pointer-events-none absolute inset-x-6 bottom-2 h-24 rounded-full blur-2xl opacity-65"
          style={{ background: 'radial-gradient(circle, #f97316, #dc2626 55%, transparent 80%)' }}
        />
        <div className="relative z-10 flex items-center justify-between text-xs mb-4">
          <span className="font-semibold text-amber-200 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400" />
            Bếp Than Hoa Sân Vườn · Chạm lật khi thanh vào vùng Vàng!
          </span>
          <span className="text-stone-300 tabular-nums">
            {skewers.filter((s) => s.flipped).length}/4 món chín tới
          </span>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-3.5">
          {skewers.map((sk, i) => {
            const inZone = sk.cook >= 55 && sk.cook <= 92;
            return (
              <button
                key={sk.id}
                type="button"
                onClick={() => handleFlip(i)}
                className={`game-btn relative p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  sk.flipped
                    ? 'bg-emerald-500/20 border-emerald-300/50'
                    : inZone
                      ? 'bg-amber-400/20 border-amber-300 ring-2 ring-amber-300/60 scale-[1.02]'
                      : 'bg-black/45 border-white/12 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-white">{sk.name}</span>
                  <span
                    className={`text-[11px] font-bold ${
                      sk.flipped
                        ? 'text-emerald-300'
                        : inZone
                          ? 'text-amber-200'
                          : 'text-stone-400'
                    }`}
                  >
                    {sk.flipped ? 'Chín vàng!' : inZone ? 'LẬT NGAY!' : 'Đang nướng...'}
                  </span>
                </div>
                <div className="mt-3 h-2.5 rounded-full bg-white/10 relative overflow-hidden">
                  <div className="absolute inset-y-0 left-[55%] w-[37%] bg-amber-300/35" />
                  <div
                    className={`h-full transition-all duration-100 ${
                      sk.flipped ? 'bg-emerald-400' : inZone ? 'bg-amber-300' : 'bg-orange-500'
                    }`}
                    style={{ width: `${sk.cook}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. LIVE VISUAL PROPS CANVAS FOR WARM GATHERINGS (Tea / Food / Toast / Photo Flash)
// ============================================================================
type GatheringFxKind = 'none' | 'tea' | 'food' | 'toast' | 'photo';

function GatheringFXCanvas({ fx, signal }: { fx: GatheringFxKind; signal: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef({ kind: 'none' as GatheringFxKind, life: 0 });

  useEffect(() => {
    if (signal === 0) return;
    animRef.current = { kind: fx, life: 1 };
  }, [fx, signal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 430;
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);

      const a = animRef.current;
      if (a.life > 0) {
        a.life = Math.max(0, a.life - dt * 0.45);
        const alpha = a.life > 0.2 ? 1 : a.life / 0.2;
        ctx.save();
        ctx.globalAlpha = alpha;

        if (a.kind === 'tea') {
          // Animated Steaming Teacup / Coffee Cup right in the foreground center
          const cx = W / 2;
          const cy = 278;
          // Rising warm aroma curls
          ctx.strokeStyle = 'rgba(255, 251, 235, 0.72)';
          ctx.lineWidth = 2.5;
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.moveTo(cx + i * 16, cy - 28);
            ctx.quadraticCurveTo(
              cx + i * 16 + Math.sin(t * 4 + i) * 14,
              cy - 58,
              cx + i * 16 - Math.sin(t * 4 + i) * 10,
              cy - 88,
            );
            ctx.stroke();
          }
          // Porcelain cup
          ctx.fillStyle = '#fef3c7';
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(cx - 36, cy - 22, 72, 46, [4, 4, 24, 24]);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx + 36, cy, 13, -Math.PI / 2, Math.PI / 2);
          ctx.stroke();
          // Warm amber tea surface
          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.ellipse(cx, cy - 20, 32, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (a.kind === 'food') {
          // Steaming Warm Family Dish Bowl + Rising Golden Hearts
          const cx = W / 2;
          const cy = 282;
          ctx.fillStyle = '#fefce8';
          ctx.strokeStyle = '#ca8a04';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy - 10, 52, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.ellipse(cx, cy - 10, 46, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          for (let i = 0; i < 6; i++) {
            const hy = cy - 28 - ((1 - a.life) * 85 + i * 12);
            const hx = cx + Math.sin(t * 3 + i) * 44;
            ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb7185';
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText(i % 2 === 0 ? '✦' : '♥', hx, hy);
          }
        } else if (a.kind === 'toast') {
          // Animated Clinking Glasses in Center!
          const prog = 1 - a.life;
          const clink = Math.sin(Math.min(1, prog * 1.5) * Math.PI);
          [-1, 1].forEach((side) => {
            ctx.save();
            ctx.translate(W / 2 + side * (66 - clink * 38), 235 - clink * 14);
            ctx.rotate(-side * (0.1 + clink * 0.22));
            ctx.strokeStyle = 'rgba(255,255,255,0.9)';
            ctx.lineWidth = 2.5;
            ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
            ctx.beginPath();
            ctx.roundRect(-18, -32, 36, 48, [4, 4, 16, 16]);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, 16);
            ctx.lineTo(0, 68);
            ctx.moveTo(-18, 68);
            ctx.lineTo(18, 68);
            ctx.stroke();
            ctx.restore();
          });
          if (clink > 0.65) {
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(W / 2, 205, prog * 68, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (a.kind === 'photo') {
          // Crisp Camera Shutter Flash + Golden Polaroid Frame!
          if (a.life > 0.82) {
            ctx.fillStyle = `rgba(255,255,255,${(a.life - 0.82) * 5})`;
            ctx.fillRect(0, 0, W, H);
          }
          ctx.strokeStyle = 'rgba(254, 243, 199, 0.9)';
          ctx.lineWidth = 4;
          ctx.strokeRect(120, 42, W - 240, H - 104);
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 12px monospace';
          ctx.fillText('KỶ NIỆM ĐÃ LƯU · ✦', 136, 68);
        }

        ctx.restore();
      }

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={430}
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
    />
  );
}

// ============================================================================
// 4. WARM INTERACTIVE GATHERING STAGE (Parents & Friends Coffee/Network)
// ============================================================================
export type GatheringKind =
  | 'rel_parents_dinner'
  | 'rel_parents_health'
  | 'rel_parents_tea'
  | 'rel_parents_trip'
  | 'rel_friends_coffee'
  | 'rel_friends_network';

export function WarmGatheringStage({
  state,
  kind,
  onFinish,
}: SocialSceneProps & { kind: GatheringKind }) {
  const [done, setDone] = useState<string[]>([]);
  const [quote, setQuote] = useState(getInitialGatheringQuote(kind));
  const [fx, setFx] = useState<GatheringFxKind>('none');
  const [fxSignal, setFxSignal] = useState(0);
  const heroSprite = HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull;

  const cfg = getGatheringConfig(kind, state);

  const handleTapStep = (step: (typeof cfg.steps)[number]) => {
    playSound(step.fx === 'photo' ? 'levelup' : 'coin');
    setQuote(step.reply);
    setFx(step.fx);
    setFxSignal((n) => n + 1);
    if (!done.includes(step.id)) {
      setDone((prev) => [...prev, step.id]);
    }
  };

  return (
    <div className="space-y-3 select-none">
      <div className="relative w-full aspect-[16/9] max-h-[54vh] rounded-2xl overflow-hidden border border-white/12 bg-[#110e0d]">
        <img
          src={cfg.bg}
          alt={cfg.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover anim-scene-pan opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/35" />
        <GatheringFXCanvas fx={fx} signal={fxSignal} />

        {/* Live Character Presence */}
        <div className="absolute inset-x-0 bottom-0 h-[88%] flex items-end justify-center gap-6 px-6 pointer-events-none z-10">
          <ChromaSprite
            src={heroSprite}
            alt="Bạn"
            className="h-[90%] w-auto object-contain anim-hero-alive drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
          />
          {cfg.portrait && (
            <div className="mb-14 w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden border-2 border-amber-200/40 shadow-[0_16px_38px_rgba(0,0,0,0.65)]">
              <img
                src={cfg.portrait}
                alt="Người thân"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          )}
        </div>

        <div className="absolute top-3 right-3 z-30 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-amber-200/25 text-[11px] font-semibold text-amber-100 flex items-center gap-1.5 tabular-nums">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Không khí {Math.min(100, 25 + done.length * 25)}%</span>
        </div>

        <div className="absolute inset-x-4 bottom-3 z-30 flex justify-center">
          <div className="max-w-xl px-4 py-2 rounded-2xl bg-black/72 backdrop-blur-md border border-white/12 text-center">
            <p className="text-xs sm:text-sm text-stone-100 font-medium leading-snug">{quote}</p>
          </div>
        </div>
      </div>

      {/* Interactive Visual Props Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {cfg.steps.map((st) => {
          const picked = done.includes(st.id);
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleTapStep(st)}
              className={`game-btn px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                picked
                  ? 'bg-amber-300/20 border-amber-200/55 text-amber-100'
                  : 'bg-white/[0.06] hover:bg-white/[0.14] border-white/12 text-white'
              }`}
            >
              {cfg.icon}
              <span>{st.label}</span>
            </button>
          );
        })}
      </div>

      {done.length >= 2 && (
        <button
          type="button"
          onClick={() => onFinish(cfg.outcome.payload, cfg.outcome.badges, cfg.outcome.accent)}
          className="game-btn w-full py-3 rounded-xl bg-[#f5efe2] hover:bg-white text-stone-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Heart className="w-4 h-4 fill-current text-rose-600" />
          <span>Lưu giữ khoảnh khắc ấm áp này</span>
        </button>
      )}
    </div>
  );
}

function getInitialGatheringQuote(kind: GatheringKind): string {
  switch (kind) {
    case 'rel_parents_dinner':
      return 'Mẹ vừa bưng nồi canh nóng ra bàn: "Con về đúng giờ quá, ngồi xuống ăn cơm nóng với bố mẹ nào!"';
    case 'rel_parents_health':
      return 'Bác sĩ trưởng khoa niềm nở đón gia đình vào phòng khám VIP yên tĩnh.';
    case 'rel_parents_tea':
      return 'Ấm trà sen thơm ngát bên hiên nhà, bố rót chén đầu tiên hỏi thăm công việc của con.';
    case 'rel_parents_trip':
      return 'Bố mẹ rạng rỡ ngắm nhìn biển xanh nắng ấm bên khu nghỉ dưỡng gia đình.';
    case 'rel_friends_coffee':
      return 'Mùi cà phê rang xay thơm lừng, cậu bạn thân kéo ghế cười lớn: "Dạo này phất quá nha ông bạn!"';
    case 'rel_friends_network':
      return 'Không gian Lounge doanh nhân sang trọng, các nhà sáng lập trẻ đang sôi nổi chia sẻ cơ hội mới.';
  }
}

function getGatheringConfig(kind: GatheringKind, state: GameState) {
  const hasPartner = state.partner.status !== 'single';
  switch (kind) {
    case 'rel_parents_dinner':
      return {
        title: 'Bữa cơm sum vầy cùng Bố Mẹ',
        bg: ASSETS.sceneCozyKitchen,
        portrait: ASSETS.charParents,
        icon: <Utensils className="w-3.5 h-3.5 text-amber-300" />,
        steps: [
          { id: '1', fx: 'food' as const, label: 'Gắp món ngon cho Bố Mẹ', reply: 'Mẹ cười tít mắt: "Con lớn rồi mà vẫn chu đáo y như ngày nào!"' },
          { id: '2', fx: 'tea' as const, label: 'Rót chén canh & trà nóng', reply: 'Bố gật gù tự hào: "Cứ vững vàng đi từng bước thế là bố yên tâm lắm!"' },
          { id: '3', fx: 'photo' as const, label: 'Chụp tấm ảnh cả nhà sum vầy', reply: 'Cả mâm cơm rộn rã tiếng cười — khoảnh khắc bình yên quý giá hơn mọi thứ!' },
        ],
        outcome: {
          payload: {
            cost: 0,
            energyCost: 4,
            energyGain: 10,
            happyDelta: 14,
            healthDelta: 5,
            parentBondDelta: 15,
            parentHealthDelta: 6,
            partnerBondDelta: hasPartner ? 4 : 0,
            logCategory: 'Về thăm Bố Mẹ',
            logText: 'Về ăn bữa cơm gia đình ấm áp cùng Bố Mẹ (+15 Gắn kết, +6 Sức khỏe Bố Mẹ, +10 Năng lượng)!',
            logTone: 'emerald' as const,
            headline: 'Bữa Cơm Gia Đình Ấm Áp Trọn Vẹn',
            story: 'Mâm cơm nóng hổi và nụ cười hiền hậu của bố mẹ tiếp thêm nguồn năng lượng bình an không gì thay thế được.',
            fxText: '+15 Gắn kết · +10 Năng lượng',
            fxColor: '#34d399',
            sound: 'levelup' as const,
          },
          badges: ['+15 Gắn kết Bố Mẹ', '+14 Niềm vui', '+10 Năng lượng', '+6 Sức khỏe Bố Mẹ'],
          accent: 'emerald' as const,
        },
      };
    case 'rel_parents_health':
      return {
        title: 'Khám sức khỏe tổng quát VIP',
        bg: ASSETS.bgLuxury,
        portrait: ASSETS.charParents,
        icon: <Heart className="w-3.5 h-3.5 text-emerald-300" />,
        steps: [
          { id: '1', fx: 'photo' as const, label: 'Tầm soát tim mạch tổng quát', reply: 'Bác sĩ thông báo các chỉ số của bố mẹ đều ổn định và rất tích cực!' },
          { id: '2', fx: 'tea' as const, label: 'Pha trà thảo mộc bồi bổ', reply: 'Mẹ nắm tay con xúc động: "Có con lo chu toàn thế này bố mẹ khỏe hẳn ra!"' },
          { id: '3', fx: 'food' as const, label: 'Đưa Bố Mẹ dùng bữa trưa dưỡng sinh', reply: 'Cả nhà thư thái dùng bữa trưa bổ dưỡng, lòng bạn nhẹ nhõm trọn vẹn.' },
        ],
        outcome: {
          payload: {
            cost: 8,
            energyCost: 6,
            happyDelta: 12,
            parentBondDelta: 16,
            parentHealthDelta: 18,
            logCategory: 'Chăm sức khỏe Bố Mẹ',
            logText: 'Đưa Bố Mẹ khám tổng quát VIP & bồi bổ sức khỏe (+18 Sức khỏe Bố Mẹ, +16 Gắn kết)!',
            logTone: 'emerald' as const,
            headline: 'Bố Mẹ Khỏe Mạnh — Lòng Con An Tâm!',
            story: 'Kết quả khám tốt đẹp cùng sự chăm sóc tận tình giúp sức khỏe bố mẹ cải thiện rõ rệt.',
            fxText: '+18 Khỏe Bố Mẹ · +16 Gắn kết',
            fxColor: '#34d399',
            sound: 'levelup' as const,
          },
          badges: ['+18 Sức khỏe Bố Mẹ', '+16 Gắn kết', '+12 Niềm vui'],
          accent: 'emerald' as const,
        },
      };
    case 'rel_parents_tea':
      return {
        title: 'Trà chiều tâm sự cùng Bố Mẹ',
        bg: ASSETS.sceneChess,
        portrait: ASSETS.charParents,
        icon: <Coffee className="w-3.5 h-3.5 text-amber-300" />,
        steps: [
          { id: '1', fx: 'tea' as const, label: 'Rót chén trà sen nóng hổi', reply: 'Hương trà sen dịu nhẹ lan tỏa, bố mỉm cười kể lại những kỷ niệm xưa.' },
          { id: '2', fx: 'toast' as const, label: 'Nâng chén nghe lời khuyên vàng', reply: 'Những chiêm nghiệm điềm tĩnh của bố mẹ giúp bạn nhìn rõ hướng đi dài hạn.' },
          { id: '3', fx: 'photo' as const, label: 'Chụp ảnh hiên trà nắng chiều', reply: 'Không gian tĩnh lặng đầy yêu thương nạp lại sự bình an sâu lắng.' },
        ],
        outcome: {
          payload: {
            cost: 0,
            energyCost: 4,
            energyGain: 12,
            happyDelta: 11,
            parentBondDelta: 11,
            parentHealthDelta: 4,
            skillKey: 'fin' as const,
            skillGain: 2,
            logCategory: 'Trà chiều gia đình',
            logText: 'Ngồi uống trà sen và lắng nghe lời khuyên quý báu từ Bố Mẹ (+11 Gắn kết, +12 Năng lượng).',
            logTone: 'sky' as const,
            headline: 'Chén Trà Chiều — Đong Đầy Yêu Thương',
            story: 'Một buổi chiều chậm lại bên bố mẹ giúp tâm trí thanh thản và sáng suốt hơn hẳn.',
            fxText: '+11 Gắn kết · +12 Năng lượng',
            fxColor: '#38bdf8',
            sound: 'coin' as const,
          },
          badges: ['+11 Gắn kết Bố Mẹ', '+12 Năng lượng', '+2 Tư duy Tài chính'],
          accent: 'sky' as const,
        },
      };
    case 'rel_parents_trip':
      return {
        title: 'Du lịch nghỉ dưỡng cùng Bố Mẹ',
        bg: ASSETS.bgVilla,
        portrait: ASSETS.charParents,
        icon: <Sparkles className="w-3.5 h-3.5 text-amber-300" />,
        steps: [
          { id: '1', fx: 'photo' as const, label: 'Chụp ảnh biệt thự hồ bơi', reply: 'Bố mẹ trầm trồ trước khung cảnh xanh mát: "Đẹp như tranh vẽ con ạ!"' },
          { id: '2', fx: 'tea' as const, label: 'Uống trà sáng đón gió biển', reply: 'Không khí trong lành giúp bố mẹ hít thở thật sảng khoái và khỏe khoắn.' },
          { id: '3', fx: 'food' as const, label: 'Tiệc hải sản gia đình tối', reply: 'Tiếng cười giòn tan bên sóng biển trở thành ký ức đẹp nhất của cả gia đình.' },
        ],
        outcome: {
          payload: {
            cost: 14,
            energyCost: 8,
            energyGain: 14,
            happyDelta: 18,
            healthDelta: 6,
            repDelta: 3,
            parentBondDelta: 22,
            parentHealthDelta: 14,
            logCategory: 'Du lịch Gia đình',
            logText: 'Tổ chức chuyến du lịch nghỉ dưỡng sang trọng tặng Bố Mẹ (+22 Gắn kết, +14 Sức khỏe Bố Mẹ)!',
            logTone: 'emerald' as const,
            headline: 'Kỳ Nghỉ Hạnh Phúc Bên Bố Mẹ!',
            story: 'Nụ cười rạng rỡ của bố mẹ trong suốt chuyến đi là phần thưởng lớn nhất cho mọi nỗ lực kiếm tiền của bạn.',
            fxText: '+22 Gắn kết · +14 Khỏe Bố Mẹ',
            fxColor: '#34d399',
            sound: 'levelup' as const,
          },
          badges: ['+22 Gắn kết Bố Mẹ', '+14 Sức khỏe Bố Mẹ', '+18 Niềm vui', '+3 Uy tín'],
          accent: 'emerald' as const,
        },
      };
    case 'rel_friends_coffee':
      return {
        title: 'Cà phê tám chuyện cùng hội bạn',
        bg: ASSETS.bgStudio,
        portrait: undefined,
        icon: <Coffee className="w-3.5 h-3.5 text-amber-300" />,
        steps: [
          { id: '1', fx: 'tea' as const, label: 'Gọi ly cà phê rang xay nóng', reply: 'Cả nhóm vừa nhấp ngụm cà phê thơm vừa bật cười nhớ thời mới lập nghiệp.' },
          { id: '2', fx: 'toast' as const, label: 'Chạm ly bàn kèo đầu tư mới', reply: 'Bạn thân bật mí thêm mấy góc nhìn tài chính & cơ hội kinh doanh cực giá trị!' },
          { id: '3', fx: 'photo' as const, label: 'Chụp tấm ảnh hội tri kỷ', reply: 'Tình bạn bền chặt khiến tinh thần nhẹ bẫng, đầy hứng khởi.' },
        ],
        outcome: {
          payload: {
            cost: 1.5,
            energyCost: 5,
            energyGain: 8,
            happyDelta: 11,
            friendBondDelta: 12,
            networkDelta: 4,
            skillKey: 'fin' as const,
            skillGain: 2,
            logCategory: 'Cà phê bạn thân',
            logText: 'Ngồi cà phê trò chuyện rôm rả cùng bạn thân (+12 Thân thiết, +4 Đối tác, +2 Tài chính).',
            logTone: 'sky' as const,
            headline: 'Buổi Cà Phê Rôm Rả Cùng Tri Kỷ',
            story: 'Những câu chuyện không hồi kết giúp bạn giải tỏa stress và thu về thêm ý tưởng mới.',
            fxText: '+12 Bạn bè · +11 Vui',
            fxColor: '#38bdf8',
            sound: 'coin' as const,
          },
          badges: ['+12 Thân thiết bạn bè', '+11 Niềm vui', '+4 Đối tác', '+2 Tài chính'],
          accent: 'sky' as const,
        },
      };
    default:
      return {
        title: 'Tiệc tối Doanh nhân & Đối tác VIP',
        bg: ASSETS.sceneBar,
        portrait: undefined,
        icon: <Wine className="w-3.5 h-3.5 text-amber-300" />,
        steps: [
          { id: '1', fx: 'toast' as const, label: 'Nâng ly khai vị giới thiệu', reply: 'Phong thái tự tin của bạn lập tức thu hút sự chú ý của nhiều Founder và nhà đầu tư.' },
          { id: '2', fx: 'food' as const, label: 'Dùng tiệc tối trao đổi tầm nhìn', reply: 'Một đối tác lớn ấn tượng mạnh và ngỏ ý hợp tác ngay trong quý tới!' },
          { id: '3', fx: 'photo' as const, label: 'Chụp ảnh lưu niệm nhóm VIP', reply: 'Mạng lưới quan hệ và uy tín cá nhân của bạn mở rộng vượt bậc.' },
        ],
        outcome: {
          payload: {
            cost: 5,
            energyCost: 8,
            happyDelta: 10,
            repDelta: 5,
            friendBondDelta: 6,
            networkDelta: 10,
            skillKey: 'mgmt' as const,
            skillGain: 3,
            logCategory: 'Kết nối VIP',
            logText: 'Tỏa sáng tại tiệc tối doanh nhân (+10 Đối tác, +6 Thân thiết, +5 Uy tín)!',
            logTone: 'emerald' as const,
            headline: 'Dấu Ấn Doanh Nhân Tại Lounge VIP',
            story: 'Cuộc trò chuyện sắc sảo mang về hàng loạt đối tác chất lượng và nâng tầm uy tín của bạn.',
            fxText: '+10 Đối tác · +5 Uy tín',
            fxColor: '#34d399',
            sound: 'levelup' as const,
          },
          badges: ['+10 Đối tác mới', '+6 Thân thiết', '+5 Uy tín', '+3 Quản trị'],
          accent: 'emerald' as const,
        },
      };
  }
}
