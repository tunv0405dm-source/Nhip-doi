import { useEffect, useRef, useState } from 'react';
import { Flame, Gift, Heart, Sparkles, Wine } from 'lucide-react';
import { ASSETS } from '../../data/catalogs';
import type { GameState } from '../../types/game';
import { playSound } from '../../utils/audio';
import { clamp, formatMoney, getPartnerProfile } from '../../utils/engine';
import { HERO_OUTFIT_SPRITES, PARTNER_OUTFIT_SPRITES } from '../../utils/presentation';
import { ChromaSprite } from '../ChromaSprite';
import type { SceneCompletionHandler } from './LeisureCanvasGames';

interface RomanceSceneProps {
  state: GameState;
  mode?: 'date' | 'rooftop' | 'trip';
  onFinish: SceneCompletionHandler;
}

// ============================================================================
// Reusable 60fps Romance FX Canvas: Clinking Wine Glasses + Floating Petals/Steam/Hearts
// ============================================================================
function RomanceFXCanvas({
  burstSignal,
  burstType,
  warmIntensity,
  showBathSteam = false,
}: {
  burstSignal: number;
  burstType: 'wine' | 'hearts' | 'petals';
  warmIntensity: number;
  showBathSteam?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clinkAnimRef = useRef(0);
  const particlesRef = useRef<
    { x: number; y: number; vx: number; vy: number; a: number; size: number; kind: 'heart' | 'spark' | 'petal' }[]
  >([]);

  useEffect(() => {
    if (burstSignal === 0) return;
    if (burstType === 'wine') {
      clinkAnimRef.current = 1;
    }
    const count = burstType === 'hearts' ? 26 : 22;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x: 400 + (Math.random() - 0.5) * 140,
        y: 215 + (Math.random() - 0.5) * 70,
        vx: (Math.random() - 0.5) * 165,
        vy: -55 - Math.random() * 145,
        a: 1,
        size: 11 + Math.random() * 12,
        kind: burstType === 'hearts' ? 'heart' : burstType === 'petals' ? 'petal' : 'spark',
      });
    }
  }, [burstSignal, burstType]);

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

      // Ambient warm candlelight bokeh or soft rising bath steam
      const bokehCount = 14 + Math.round(warmIntensity * 10);
      for (let i = 0; i < bokehCount; i++) {
        const bx = ((i * 67 + Math.sin(t * 0.6 + i) * 32) % W + W) % W;
        const by = H - ((t * (18 + (i % 4) * 6) + i * 47) % (H + 40));
        const r = showBathSteam ? 14 + (i % 4) * 8 : 3 + (i % 4) * 2.5;
        ctx.fillStyle = showBathSteam
          ? 'rgba(255, 241, 242, 0.08)'
          : i % 3 === 0
            ? `rgba(251, 113, 133, ${0.18 + warmIntensity * 0.14})`
            : `rgba(253, 224, 150, ${0.22 + warmIntensity * 0.14})`;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // REAL ANIMATED CLINKING CRYSTAL WINE GLASSES when 'wine' action is triggered!
      if (clinkAnimRef.current > 0) {
        clinkAnimRef.current = Math.max(0, clinkAnimRef.current - dt * 0.62);
        const prog = 1 - clinkAnimRef.current;
        const approach = Math.sin(Math.min(1, prog * 1.4) * Math.PI);
        const alpha = clinkAnimRef.current > 0.2 ? 1 : clinkAnimRef.current / 0.2;

        ctx.save();
        ctx.globalAlpha = alpha;
        const drawGlass = (side: -1 | 1) => {
          ctx.save();
          const gx = W / 2 + side * (78 - approach * 44);
          const gy = 225 - approach * 18;
          ctx.translate(gx, gy);
          ctx.rotate(-side * (0.08 + approach * 0.24));

          // Crimson Wine inside crystal bowl
          ctx.fillStyle = 'rgba(190, 18, 60, 0.85)';
          ctx.beginPath();
          ctx.moveTo(-22, -8);
          ctx.quadraticCurveTo(-20, 26, 0, 28);
          ctx.quadraticCurveTo(20, 26, 22, -8);
          ctx.closePath();
          ctx.fill();

          // Crystal Rim & Stem
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(-24, -34);
          ctx.quadraticCurveTo(-26, 28, 0, 30);
          ctx.quadraticCurveTo(26, 28, 24, -34);
          ctx.moveTo(0, 30);
          ctx.lineTo(0, 92);
          ctx.moveTo(-22, 92);
          ctx.lineTo(22, 92);
          ctx.stroke();

          // Specular highlight
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-14, -22);
          ctx.lineTo(-14, 6);
          ctx.stroke();
          ctx.restore();
        };

        drawGlass(-1);
        drawGlass(1);

        // Golden Clink Impact Ring at moment of contact!
        if (approach > 0.72) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(W / 2, 194, (1 - clinkAnimRef.current) * 65, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Active burst particles
      const pts = particlesRef.current;
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 65 * dt;
        p.a -= dt * 0.88;
        if (p.a <= 0) {
          pts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.a);
        if (p.kind === 'heart') {
          ctx.fillStyle = '#fb7185';
          ctx.font = `bold ${Math.round(p.size)}px sans-serif`;
          ctx.fillText('♥', p.x, p.y);
        } else if (p.kind === 'petal') {
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * 0.55, p.size * 0.3, p.x * 0.03, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#fde68a';
          ctx.font = `bold ${Math.round(p.size)}px sans-serif`;
          ctx.fillText('✦', p.x, p.y);
        }
        ctx.restore();
      }

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [warmIntensity, showBathSteam]);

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
// 1. INTERACTIVE DATE / ROOFTOP / RESORT STAGE — Exact Visuals for Toast / Hug / Kiss!
// ============================================================================
export function RomanceDateInteractive({ state, mode = 'date', onFinish }: RomanceSceneProps) {
  const pProf = getPartnerProfile(state);
  const partnerName = pProf?.name || 'Người thương';
  const heroSprite = HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull;
  const partnerSprite = PARTNER_OUTFIT_SPRITES[state.partnerOutfitId] || ASSETS.spritePartnerRed;

  // activeVisual strictly reflects the exact romantic action currently happening!
  const [activeVisual, setActiveVisual] = useState<'arrive' | 'toast' | 'hug' | 'kiss'>('arrive');
  const [doneActions, setDoneActions] = useState<string[]>([]);
  const [burstSignal, setBurstSignal] = useState(0);
  const [burstType, setBurstType] = useState<'wine' | 'hearts' | 'petals'>('wine');
  const [dialogue, setDialogue] = useState(
    mode === 'trip'
      ? `"Hồ bơi vô cực tối nay chỉ có hai đứa mình thôi đó anh... lại gần em đi~"`
      : mode === 'rooftop'
        ? `"Gió tầng thượng mát quá, nhưng vòng tay anh ấm hơn nhiều~"`
        : `"Ánh nến tối nay lãng mạn quá... anh định mở màn buổi hẹn thế nào đây?"`,
  );

  const baseBg =
    mode === 'trip'
      ? ASSETS.sceneIntimatePool
      : mode === 'rooftop'
        ? ASSETS.sceneIntimateBalcony
        : ASSETS.sceneDateCandle;

  // When player clicks Hug -> show REAL hugging couple artwork! When player clicks Kiss -> show REAL kissing artwork!
  const currentBg =
    activeVisual === 'hug'
      ? ASSETS.sceneRomanceHug
      : activeVisual === 'kiss'
        ? ASSETS.sceneRomanceKiss
        : baseBg;

  const showStandingSprites = activeVisual === 'arrive' || activeVisual === 'toast';

  const actions =
    mode === 'trip'
      ? [
          {
            id: 'champagne',
            visual: 'toast' as const,
            label: 'Khui Champagne & Chạm ly',
            burst: 'wine' as const,
            line: `"Cụng ly nào anh yêu! Tiếng chạm ly với champagne lạnh làm người em lâng lâng rồi~"`,
          },
          {
            id: 'embrace',
            visual: 'hug' as const,
            label: 'Ôm chặt eo nàng bên hồ',
            burst: 'petals' as const,
            line: `"Ưm... tay anh ấm quá, ôm sát eo em thế này đừng buông ra nha anh~"`,
          },
          {
            id: 'kiss',
            visual: 'kiss' as const,
            label: 'Hôn ngọt dưới ánh trăng',
            burst: 'hearts' as const,
            line: `"Môi anh ngọt hơn cả rượu vang... đêm nay ở resort mình đừng ngủ sớm nhé anh~"`,
          },
        ]
      : [
          {
            id: 'toast',
            visual: 'toast' as const,
            label: 'Rót vang & Chạm ly ánh nến',
            burst: 'wine' as const,
            line: `"Ly vang đỏ này ngon quá, nhưng ánh mắt anh nhìn em còn làm em say hơn nhiều~"`,
          },
          {
            id: 'hug',
            visual: 'hug' as const,
            label: 'Ôm sát eo dìu điệu chậm',
            burst: 'petals' as const,
            line: `"Anh ôm sát eo em thế này tim em đập thình thịch hết rồi... vai anh vững chãi quá~"`,
          },
          {
            id: 'kiss',
            visual: 'kiss' as const,
            label: 'Thì thầm & Hôn lên môi',
            burst: 'hearts' as const,
            line: `"Ưm... giữa ánh đèn thành phố thế này anh làm em mềm nhũn trong vòng tay rồi đó~"`,
          },
        ];

  const triggerAction = (act: (typeof actions)[number]) => {
    playSound(act.burst === 'hearts' ? 'levelup' : 'coin');
    setActiveVisual(act.visual);
    setBurstType(act.burst);
    setBurstSignal((n) => n + 1);
    setDialogue(act.line);
    if (!doneActions.includes(act.id)) {
      setDoneActions((prev) => [...prev, act.id]);
    }
  };

  const closeness = doneActions.length;

  const handleFinishDate = () => {
    if (mode === 'trip') {
      onFinish(
        {
          cost: 15,
          energyCost: 8,
          energyGain: 15,
          happyDelta: 20,
          healthDelta: 8,
          repDelta: 4,
          partnerBondDelta: 22,
          logCategory: 'Du lịch Resort',
          logText: `Kỳ nghỉ biệt thự hồ bơi riêng tư đầy say đắm cùng ${partnerName}, +22 Gắn kết & +20 Niềm vui!`,
          logTone: 'emerald',
          headline: `Đêm Resort Hồ Bơi Khó Quên Cùng ${partnerName}`,
          story: `Champagne lạnh, cái ôm siết và nụ hôn ngọt ngào dưới ánh trăng khiến tình cảm hai bạn thăng hoa trọn vẹn.`,
          fxText: '+22 Gắn kết · +20 Vui',
          fxColor: '#fb7185',
          sound: 'levelup',
        },
        ['+22 Gắn kết', '+20 Niềm vui', '+15 Năng lượng', '+4 Uy tín'],
        'rose',
      );
    } else if (mode === 'rooftop') {
      onFinish(
        {
          cost: 6.5,
          energyCost: 6,
          happyDelta: 15,
          repDelta: 3,
          partnerBondDelta: 18,
          logCategory: 'Rooftop ánh nến',
          logText: `Đêm rượu vang, ôm eo khiêu vũ và nụ hôn say đắm cùng ${partnerName} trên tầng thượng!`,
          logTone: 'emerald',
          headline: `Đêm Rooftop Ngọt Ngào Cùng ${partnerName}`,
          story: `Giữa ánh đèn Sài Gòn lung linh, hai bạn chạm ly vang, ôm sát eo nhau và trao nụ hôn đầy mê đắm.`,
          fxText: '+18 Gắn kết · +15 Vui',
          fxColor: '#fb7185',
          sound: 'levelup',
        },
        ['+18 Gắn kết', '+15 Niềm vui', '+3 Uy tín'],
        'rose',
      );
    } else {
      onFinish(
        {
          cost: 3.5,
          energyCost: 6,
          happyDelta: 13,
          partnerBondDelta: 14,
          logCategory: 'Hẹn hò tối',
          logText: `Buổi tối hẹn hò ánh nến đầy lãng mạn bên ${partnerName}, gắn kết tăng mạnh!`,
          logTone: 'emerald',
          headline: `Buổi Tối Ánh Nến Bên ${partnerName}`,
          story: `Tiếng chạm ly vang, vòng tay ấm áp và nụ hôn ngọt ngào khiến ${partnerName} rạng rỡ suốt cả đêm.`,
          fxText: '+14 Gắn kết · +13 Vui',
          fxColor: '#fb7185',
          sound: 'levelup',
        },
        ['+14 Gắn kết', '+13 Niềm vui'],
        'rose',
      );
    }
  };

  return (
    <div className="space-y-3 select-none">
      {/* Full-Bleed Live Cinema Stage Matching Exact Action */}
      <div className="relative w-full aspect-[16/9] max-h-[58vh] rounded-2xl overflow-hidden border border-rose-200/20 bg-[#0d0a10]">
        <img
          key={currentBg}
          src={currentBg}
          alt="Không gian hẹn hò"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover anim-scene-pan transition-all duration-700"
        />
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(circle at 50% 58%, rgba(251,113,133,0.18), rgba(12,8,18,0.68) 80%)',
            opacity: 0.45 + closeness * 0.14,
          }}
        />
        <RomanceFXCanvas
          burstSignal={burstSignal}
          burstType={burstType}
          warmIntensity={closeness / 3}
        />

        {/* Standing Sprites ONLY during Arrival & Toast (Hug & Kiss show authentic close-up couple cinema art!) */}
        {showStandingSprites && (
          <div className="absolute inset-x-0 bottom-0 h-[92%] flex items-end justify-center pointer-events-none z-10">
            <div
              className="h-[88%] flex items-end transition-transform duration-700 ease-out"
              style={{ transform: `translateX(${activeVisual === 'toast' ? 28 : 0}px)` }}
            >
              <ChromaSprite
                src={heroSprite}
                alt="Bạn"
                className="h-full w-auto object-contain anim-hero-alive drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
              />
            </div>
            <div
              className="h-[84%] flex items-end transition-transform duration-700 ease-out"
              style={{ transform: `translateX(${activeVisual === 'toast' ? -28 : 0}px)` }}
            >
              <ChromaSprite
                src={partnerSprite}
                alt={partnerName}
                className="h-full w-auto object-contain anim-partner-alive drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
              />
            </div>
          </div>
        )}

        {/* Minimal Floating Chemistry Indicator */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-rose-300/25">
          <Heart className="w-3.5 h-3.5 text-rose-400 fill-current" />
          <span className="text-[11px] font-semibold text-rose-100 tabular-nums">
            Cảm xúc {Math.min(100, 25 + closeness * 25)}%
          </span>
        </div>

        {/* Live Subtitle Overlay */}
        <div className="absolute inset-x-4 bottom-3 z-30 flex justify-center">
          <div className="max-w-xl px-4 py-2 rounded-2xl bg-black/72 backdrop-blur-md border border-white/12 text-center">
            <p className="text-xs sm:text-sm text-rose-50 font-medium leading-snug">
              <span className="text-rose-300 font-bold mr-1.5">{partnerName}:</span>
              {dialogue}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Romance Action Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {actions.map((act) => {
          const done = doneActions.includes(act.id);
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => triggerAction(act)}
              className={`game-btn px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                done
                  ? 'bg-rose-400/20 border-rose-300/50 text-rose-100'
                  : 'bg-white/[0.06] hover:bg-rose-500/20 border-white/12 hover:border-rose-300/45 text-white'
              }`}
            >
              {act.burst === 'wine' ? (
                <Wine className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <Heart className="w-3.5 h-3.5 text-rose-300" />
              )}
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>

      {closeness >= 2 && (
        <button
          type="button"
          onClick={handleFinishDate}
          className="game-btn w-full py-3 rounded-xl bg-gradient-to-r from-rose-400 via-pink-300 to-amber-200 text-stone-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[0_10px_26px_rgba(251,113,133,0.3)]"
        >
          <Sparkles className="w-4 h-4" />
          <span>Khép lại khoảnh khắc trọn vẹn & Nhận cảm xúc</span>
        </button>
      )}
    </div>
  );
}

// ============================================================================
// 2. ROMANCE COOKING PAN MINI-GAME — Partner Cheering Right Beside Sizzling Stove!
// ============================================================================
export function RomanceCookingGame({ state, onFinish }: RomanceSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pProf = getPartnerProfile(state);
  const partnerName = pProf?.name || 'Người thương';
  const partnerSprite = PARTNER_OUTFIT_SPRITES[state.partnerOutfitId] || ASSETS.spritePartnerRed;
  const [sears, setSears] = useState(0);
  const [msg, setMsg] = useState(
    `${partnerName}: "Đợi chấm trắng vào vùng lửa vàng rồi anh xóc chảo áp Steak nha!"`,
  );
  const finishedRef = useRef(false);

  const panRef = useRef({
    heatPos: 0.5,
    osc: 0,
    tossAnim: 0,
    sears: 0,
    sparks: [] as { x: number; y: number; vx: number; vy: number; a: number; color: string }[],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bg = new Image();
    bg.crossOrigin = 'anonymous';
    bg.referrerPolicy = 'no-referrer';
    bg.src = ASSETS.sceneCozyKitchen;

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 410;
      const t = now / 1000;
      const p = panRef.current;
      p.osc += dt * 3.1;
      p.heatPos = 0.5 + Math.sin(p.osc) * 0.44;
      if (p.tossAnim > 0) p.tossAnim = Math.max(0, p.tossAnim - dt * 2.4);

      ctx.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
        ctx.fillStyle = 'rgba(15, 10, 8, 0.4)';
        ctx.fillRect(0, 0, W, H);
      }

      // Gas Stove Burner & Flickering Blue-Orange Flames positioned cleanly right of Partner
      const cx = 485;
      const cy = 260;
      for (let i = -3; i <= 3; i++) {
        const fh = 16 + Math.sin(t * 22 + i) * 6;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.72)' : 'rgba(251, 146, 60, 0.85)';
        ctx.beginPath();
        ctx.moveTo(cx + i * 24 - 8, cy + 46);
        ctx.quadraticCurveTo(cx + i * 24, cy + 46 - fh, cx + i * 24 + 8, cy + 46);
        ctx.fill();
      }

      // Cast-iron Skillet
      const panLift = Math.sin(p.tossAnim * Math.PI) * 28;
      ctx.save();
      ctx.translate(cx, cy - panLift);
      ctx.rotate(-Math.sin(p.tossAnim * Math.PI) * 0.14);

      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(118, 6);
      ctx.lineTo(255, -24);
      ctx.stroke();

      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 140, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Steak progressively browning with visible grill sear marks as sears increase!
      const foodFly = Math.sin(p.tossAnim * Math.PI) * 95;
      const steakColors = ['#dc2626', '#b91c1c', '#9a3412', '#78350f'];
      ctx.save();
      ctx.translate(0, -foodFly);
      ctx.rotate(p.tossAnim * Math.PI * 2);
      ctx.fillStyle = steakColors[Math.min(3, p.sears)];
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-18, -4, 54, 24, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Charred grill stripes appear after first sear
      if (p.sears >= 1) {
        ctx.strokeStyle = 'rgba(28, 12, 6, 0.72)';
        ctx.lineWidth = 3;
        for (let g = -2; g <= 1; g++) {
          ctx.beginPath();
          ctx.moveTo(-26 + g * 16, -16);
          ctx.lineTo(-10 + g * 16, 12);
          ctx.stroke();
        }
      }

      // Cherry tomatoes & rosemary
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(46, -6, 10, 0, Math.PI * 2);
      ctx.arc(62, 6, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(-10, -8, 22, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      // Rising sizzle steam & butter sparks
      if (Math.random() < dt * 16) {
        p.sparks.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy - 16,
          vx: (Math.random() - 0.5) * 28,
          vy: -45 - Math.random() * 55,
          a: 0.72,
          color: Math.random() < 0.35 ? '#fbbf24' : 'rgba(255,255,255,0.65)',
        });
      }
      for (let i = p.sparks.length - 1; i >= 0; i--) {
        const sp = p.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.a -= dt * 0.9;
        if (sp.a <= 0) {
          p.sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = Math.max(0, sp.a);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Heat Zone Timing Bar cleanly beneath skillet
      const barX = 275;
      const barY = 356;
      const barW = 420;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 18, 9);
      ctx.fill();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.beginPath();
      ctx.roundRect(barX + barW * 0.36, barY + 2, barW * 0.28, 14, 7);
      ctx.fill();
      const curX = barX + p.heatPos * barW;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(curX, barY + 9, 10, 0, Math.PI * 2);
      ctx.fill();

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleToss = () => {
    const p = panRef.current;
    if (finishedRef.current) return;
    p.tossAnim = 1;
    const hit = Math.abs(p.heatPos - 0.5) <= 0.16;
    if (hit) {
      p.sears += 1;
      setSears(p.sears);
      playSound('coin');
      setMsg(`${partnerName}: "Thơm nức cả bếp luôn rồi anh ơi! Áp chảo chuẩn ${p.sears}/3!"`);
      for (let i = 0; i < 16; i++) {
        p.sparks.push({
          x: 485 + (Math.random() - 0.5) * 90,
          y: 230,
          vx: (Math.random() - 0.5) * 180,
          vy: -80 - Math.random() * 110,
          a: 1,
          color: '#fde047',
        });
      }
      if (p.sears >= 3) {
        finishedRef.current = true;
        window.setTimeout(() => {
          onFinish(
            {
              cost: 1.2,
              energyCost: 4,
              energyGain: 12,
              happyDelta: 14,
              healthDelta: 7,
              partnerBondDelta: 14,
              logCategory: 'Vào bếp cùng nhau',
              logText: `Tự tay áp chảo Steak vàng rụm thơm phức cùng ${partnerName}, ấm áp mà lại hồi +12 Năng lượng!`,
              logTone: 'emerald',
              headline: `Bữa Tối Steak Áp Chảo Cùng ${partnerName}!`,
              story: `Bơ tỏi và hương thảo tỏa hương ngập căn bếp. ${partnerName} ôm lấy bạn từ phía sau, nếm miếng đầu tiên rồi khen ngon hơn cả nhà hàng 5 sao!`,
              fxText: '+14 Gắn kết · +12 Năng lượng',
              fxColor: '#34d399',
              sound: 'levelup',
            },
            ['+14 Gắn kết', '+14 Niềm vui', '+12 Năng lượng', '+7 Sức khỏe'],
            'emerald',
          );
        }, 720);
      }
    } else {
      playSound('warn');
      setMsg(`${partnerName}: "Hơi lệch lửa xíu — canh chấm trắng vào giữa vùng vàng rồi xóc nhé!"`);
    }
  };

  return (
    <div className="relative w-full select-none">
      <div className="relative rounded-2xl overflow-hidden border border-amber-200/15">
        <canvas
          ref={canvasRef}
          width={800}
          height={410}
          onPointerDown={handleToss}
          className="w-full aspect-[16/9] max-h-[56vh] object-cover cursor-pointer touch-none block"
        />
        {/* Actual Partner Standing Beside the Kitchen Counter Cheering You On! */}
        <div className="pointer-events-none absolute left-2 sm:left-5 bottom-0 h-[86%] flex items-end">
          <ChromaSprite
            src={partnerSprite}
            alt={partnerName}
            className="h-full w-auto object-contain anim-partner-alive drop-shadow-[0_14px_24px_rgba(0,0,0,0.8)]"
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-white">{msg}</p>
          <p className="text-[11.5px] text-amber-200 mt-0.5 tabular-nums">
            Độ chín hoàn hảo: {sears}/3 lần xóc chảo
          </p>
        </div>
        <button
          type="button"
          onClick={handleToss}
          className="game-btn px-5 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-stone-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Flame className="w-3.5 h-3.5" />
          XÓC CHẢO ÁP LỬA
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 3. LUXURY GIFT UNBOXING STAGE — Interactive Velvet Box Ribbon Pull & Reveal
// ============================================================================
const GIFT_TIERS = [
  { id: 'perfume', name: 'Nước hoa Niche Pháp', cost: 12, bond: 14, happy: 11, rep: 2, emoji: '✦' },
  { id: 'bag', name: 'Túi xách Haute Couture', cost: 35, bond: 22, happy: 16, rep: 5, emoji: '♦' },
  { id: 'diamond', name: 'Dây chuyền Kim Cương', cost: 75, bond: 30, happy: 22, rep: 9, emoji: '❖' },
];

export function RomanceGiftUnboxScene({ state, onFinish }: RomanceSceneProps) {
  const pProf = getPartnerProfile(state);
  const partnerName = pProf?.name || 'Người thương';
  const partnerSprite = PARTNER_OUTFIT_SPRITES[state.partnerOutfitId] || ASSETS.spritePartnerRed;
  const [tierIdx, setTierIdx] = useState(0);
  const [pullPct, setPullPct] = useState(0);
  const [opened, setOpened] = useState(false);
  const [burstSignal, setBurstSignal] = useState(0);
  const finishedRef = useRef(false);

  const tier = GIFT_TIERS[tierIdx];
  const canAfford = state.cash >= tier.cost;

  const handlePull = () => {
    if (!canAfford || opened) return;
    playSound('tap');
    setPullPct((prev) => {
      const next = Math.min(100, prev + 34);
      if (next >= 100 && !finishedRef.current) {
        finishedRef.current = true;
        setOpened(true);
        setBurstSignal((n) => n + 1);
        playSound('levelup');
        window.setTimeout(() => {
          onFinish(
            {
              cost: tier.cost,
              energyCost: 3,
              happyDelta: tier.happy,
              repDelta: tier.rep,
              partnerBondDelta: tier.bond,
              logCategory: 'Tặng quà bất ngờ',
              logText: `Mở hộp ${tier.name} (${formatMoney(tier.cost)}) tặng ${partnerName} dưới ánh nến, nàng vỡ òa hạnh phúc!`,
              logTone: 'emerald',
              headline: `${partnerName} vỡ òa khi mở hộp ${tier.name}!`,
              story: `Dải ruy-băng lụa vừa tuột khỏi hộp nhung đỏ, ánh lấp lánh bên trong khiến ${partnerName} reo lên đầy xúc động rồi nhào vào ôm chặt lấy bạn.`,
              fxText: `+${tier.bond} Gắn kết · +${tier.rep} Uy tín`,
              fxColor: '#fb7185',
              sound: 'levelup',
            },
            [`+${tier.bond} Gắn kết`, `+${tier.happy} Niềm vui`, `+${tier.rep} Uy tín`],
            'rose',
          );
        }, 1050);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3 select-none">
      <div className="relative w-full aspect-[16/9] max-h-[54vh] rounded-2xl overflow-hidden border border-amber-200/20 bg-[#120d14]">
        <img
          src={ASSETS.sceneDateCandle}
          alt="Hộp quà bất ngờ"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/35" />
        <RomanceFXCanvas burstSignal={burstSignal} burstType="hearts" warmIntensity={opened ? 1 : 0.45} />

        <div className="absolute inset-0 flex items-end justify-center gap-6 sm:gap-12 px-6 pb-4 z-10">
          <button
            type="button"
            onClick={handlePull}
            disabled={!canAfford || opened}
            className="game-btn relative mb-4 w-36 h-36 sm:w-44 sm:h-44 flex flex-col items-center justify-center cursor-pointer disabled:opacity-50 group"
          >
            <div
              className={`absolute inset-0 rounded-full blur-2xl transition-all duration-700 ${
                opened ? 'bg-amber-300/65 scale-150' : 'bg-rose-400/25 scale-90 group-hover:scale-105'
              }`}
            />
            <div
              className="relative z-10 w-32 sm:w-40 h-8 rounded-t-xl bg-gradient-to-r from-rose-900 via-rose-700 to-rose-900 border border-amber-300/60 shadow-lg transition-transform duration-500"
              style={{
                transform: opened
                  ? 'translateY(-44px) rotate(-14deg)'
                  : `translateY(${-pullPct * 0.12}px)`,
              }}
            >
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-b from-amber-200 to-amber-400" />
            </div>
            <div className="relative z-10 w-28 sm:w-36 h-24 rounded-b-xl bg-gradient-to-b from-rose-950 to-[#310a15] border-x border-b border-amber-300/45 flex items-center justify-center shadow-2xl">
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-b from-amber-300 to-amber-500 opacity-90" />
              {opened && (
                <div className="relative z-20 text-3xl text-amber-200 drop-shadow-[0_0_16px_#fde047] animate-bounce">
                  {tier.emoji}
                </div>
              )}
            </div>
            <span className="relative z-20 mt-2 text-[11px] font-bold text-amber-200">
              {opened ? 'Đã mở hộp!' : `Chạm kéo ruy-băng (${pullPct}%)`}
            </span>
          </button>

          <div
            className="h-[88%] flex items-end transition-transform duration-700"
            style={{ transform: opened ? 'translateX(-24px) scale(1.06)' : 'none' }}
          >
            <ChromaSprite
              src={partnerSprite}
              alt={partnerName}
              className="h-full w-auto object-contain anim-partner-alive drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {GIFT_TIERS.map((g, i) => {
          const affordable = state.cash >= g.cost;
          return (
            <button
              key={g.id}
              type="button"
              disabled={opened}
              onClick={() => {
                setTierIdx(i);
                setPullPct(0);
                playSound('tap');
              }}
              className={`game-btn p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                tierIdx === i
                  ? 'bg-rose-400/20 border-rose-300/60 text-white'
                  : 'bg-white/[0.04] border-white/10 text-stone-300 hover:bg-white/[0.08]'
              } ${!affordable ? 'opacity-50' : ''}`}
            >
              <div className="text-xs font-bold truncate">{g.name}</div>
              <div className="text-[11px] text-amber-200 font-semibold mt-0.5 tabular-nums">
                {formatMoney(g.cost)} · +{g.bond} Gắn kết
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!canAfford || opened}
        onClick={handlePull}
        className="game-btn w-full py-3 rounded-xl bg-[#f5efe2] hover:bg-white disabled:opacity-45 text-stone-950 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
      >
        <Gift className="w-4 h-4" />
        <span>
          {!canAfford
            ? `Cần ${formatMoney(tier.cost)} tiền mặt để tặng món này`
            : opened
              ? `${partnerName} đang vỡ òa hạnh phúc!`
              : `Kéo ruy-băng mở hộp ${tier.name} (${pullPct}%)`}
        </span>
      </button>
    </div>
  );
}

// ============================================================================
// 4. FULL-STAGE 18+ INTIMATE CINEMA SCENE — Exact Matching Scenes + Clinking Wine + Bath Steam
// ============================================================================
export function IntimateCinemaScene({ state, onFinish }: RomanceSceneProps) {
  const pProf = getPartnerProfile(state);
  const partnerName = pProf?.name || 'Người thương';
  const [step, setStep] = useState<'foreplay' | 'touch' | 'kiss' | 'climax'>('foreplay');
  const [sceneKey, setSceneKey] = useState<'balcony' | 'pool' | 'hug' | 'kiss' | 'night' | 'bath' | 'bedroom'>('balcony');
  const [chemistry, setChemistry] = useState(() => clamp(Math.round(state.partner.bond * 0.45), 28, 52));
  const [burstSignal, setBurstSignal] = useState(0);
  const [burstType, setBurstType] = useState<'wine' | 'hearts' | 'petals'>('hearts');
  const [candleDim, setCandleDim] = useState(false);
  const [line, setLine] = useState(
    `"Ngoài kia thành phố đã lên đèn rồi... lại đây ôm em sát thêm chút nữa đi anh~"`,
  );

  const [pulsePos, setPulsePos] = useState(50);
  const pulseRef = useRef(50);

  useEffect(() => {
    if (step !== 'kiss') return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const pos = 50 + Math.sin(((now - start) / 1000) * 3.4) * 44;
      pulseRef.current = pos;
      setPulsePos(pos);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [step]);

  const bgMap: Record<typeof sceneKey, string> = {
    balcony: ASSETS.sceneIntimateBalcony,
    pool: ASSETS.sceneIntimatePool,
    bedroom: ASSETS.sceneIntimateBedroom,
    hug: ASSETS.sceneRomanceHug,
    kiss: ASSETS.sceneRomanceKiss,
    night: ASSETS.sceneRomanceNight,
    bath: ASSETS.sceneRomanceBath,
  };

  const triggerFX = (type: 'wine' | 'hearts' | 'petals') => {
    setBurstType(type);
    setBurstSignal((n) => n + 1);
  };

  const handleForeplay = (choice: 'wine' | 'pool' | 'hug') => {
    playSound('coin');
    if (choice === 'wine') {
      setSceneKey('balcony');
      triggerFX('wine');
      setChemistry((c) => clamp(c + 18, 0, 100));
      setLine(`"Vị rượu vang hòa cùng hơi ấm trên môi anh... tim em bắt đầu loạn nhịp rồi đó~"`);
    } else if (choice === 'pool') {
      setSceneKey('pool');
      triggerFX('petals');
      setChemistry((c) => clamp(c + 20, 0, 100));
      setLine(`"Mặt nước hồ bơi đêm nay ấm áp quá... anh ôm chặt eo em nhé~"`);
    } else {
      setSceneKey('hug');
      triggerFX('hearts');
      setChemistry((c) => clamp(c + 22, 0, 100));
      setLine(`"Ưm... anh vòng tay ôm từ phía sau thế này cả người em nóng ran lên rồi~"`);
    }
    setStep('touch');
  };

  const handleTouch = (choice: 'neck' | 'curtain' | 'bath') => {
    playSound('coin');
    setCandleDim(true);
    if (choice === 'neck') {
      setSceneKey('kiss');
      triggerFX('hearts');
      setChemistry((c) => clamp(c + 20, 0, 100));
      setLine(`"Đừng hôn dọc bờ vai em thế chứ... em chịu hết nổi rồi, hôn sâu lên môi em đi anh~"`);
    } else if (choice === 'bath') {
      setSceneKey('bath');
      triggerFX('petals');
      setChemistry((c) => clamp(c + 22, 0, 100));
      setLine(`"Hơi nước hoa hồng ấm quá... tối nay chỉ có riêng hai đứa mình thôi anh yêu~"`);
    } else {
      setSceneKey('bedroom');
      triggerFX('hearts');
      setChemistry((c) => clamp(c + 24, 0, 100));
      setLine(`"Ánh nến tắt dần rồi... lại gần đây nào, để em cho anh thấy đêm nay dài thế nào~"`);
    }
    setStep('kiss');
  };

  const handleSyncKiss = () => {
    const perfect = Math.abs(pulseRef.current - 50) <= 18;
    playSound('levelup');
    triggerFX('hearts');
    setSceneKey('night');
    setChemistry((c) => clamp(c + (perfect ? 26 : 16), 0, 100));
    setLine(
      perfect
        ? `"Hơi thở hai đứa hòa làm một... nụ hôn sâu nhất từ trước tới giờ của anh làm em tan chảy hoàn toàn~"`
        : `"Ưm... ngọt ngào quá anh ơi, ở trọn bên em suốt đêm nay nhé~"`,
    );
    setStep('climax');
  };

  const handleFinishClimax = (style: 'passionate' | 'tender') => {
    const isPassionate = style === 'passionate';
    const bondGain = isPassionate ? 24 : 20;
    const happyGain = isPassionate ? 22 : 18;
    const energyGain = isPassionate ? 8 : 16;
    onFinish(
      {
        cost: 0,
        energyCost: 4,
        energyGain,
        happyDelta: happyGain,
        healthDelta: 6,
        partnerBondDelta: bondGain,
        logCategory: 'Đêm riêng tư 18+',
        logText: isPassionate
          ? `Đêm nồng nhiệt thăng hoa cùng ${partnerName} dưới ánh nến rực lửa (+${bondGain} Gắn kết, +${happyGain} Vui)!`
          : `Đêm âu yếm dịu dàng trong vòng tay ${partnerName}, hồi phục +${energyGain} Năng lượng và +${bondGain} Gắn kết!`,
        logTone: 'emerald',
        headline: isPassionate
          ? `Đêm Nồng Nhiệt Khó Quên Cùng ${partnerName}`
          : `Đêm Dịu Dàng Trọn Vẹn Bên ${partnerName}`,
        story: isPassionate
          ? `Ánh nến lập lòe, hơi thở hòa quyện và những nụ hôn sâu bất tận khiến ${partnerName} rạng rỡ mãn nguyện trong vòng tay bạn đến tận sáng.`
          : `Ôm chặt nhau lắng nghe nhịp tim bình yên giữa màn đêm ấm áp, mọi áp lực cuộc sống hoàn toàn tan biến.`,
        fxText: `+${bondGain} Gắn kết · +${happyGain} Vui`,
        fxColor: '#fb7185',
        sound: 'levelup',
      },
      [`+${bondGain} Gắn kết`, `+${happyGain} Niềm vui`, `+${energyGain} Năng lượng`, '+6 Sức khỏe'],
      'rose',
    );
  };

  return (
    <div className="space-y-3 select-none">
      <div className="relative w-full aspect-[16/9] max-h-[60vh] rounded-2xl overflow-hidden border border-rose-300/25 bg-[#0b070c]">
        <img
          key={sceneKey}
          src={bgMap[sceneKey]}
          alt="Khoảnh khắc riêng tư"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover anim-scene-pan transition-all duration-700"
          style={{
            filter: candleDim ? 'brightness(0.84) contrast(1.08) saturate(1.18)' : 'brightness(0.95)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(244,63,94,0.18), rgba(8,5,12,0.72) 82%)',
          }}
        />
        <RomanceFXCanvas
          burstSignal={burstSignal}
          burstType={burstType}
          warmIntensity={chemistry / 100}
          showBathSteam={sceneKey === 'bath'}
        />

        <div className="absolute top-3 right-3 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-rose-300/30">
          <Flame className="w-3.5 h-3.5 text-rose-400" />
          <span className="text-[11px] font-bold text-rose-100 tabular-nums">
            Nồng nhiệt {chemistry}%
          </span>
        </div>

        {step === 'kiss' && (
          <div className="absolute inset-x-8 bottom-20 z-30 flex flex-col items-center">
            <div className="w-full max-w-md h-4 rounded-full bg-black/70 border border-rose-200/30 relative overflow-hidden backdrop-blur-md">
              <div className="absolute inset-y-0 left-[32%] w-[36%] bg-rose-400/55" />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-[0_0_14px_#fb7185]"
                style={{ left: `calc(${pulsePos}% - 8px)` }}
              />
            </div>
          </div>
        )}

        <div className="absolute inset-x-4 bottom-3 z-30 flex justify-center">
          <div className="max-w-xl px-4 py-2 rounded-2xl bg-black/72 backdrop-blur-md border border-rose-200/18 text-center">
            <p className="text-xs sm:text-sm text-rose-50 font-medium leading-snug">
              <span className="text-rose-300 font-bold mr-1.5">{partnerName}:</span>
              {line}
            </p>
          </div>
        </div>
      </div>

      {step === 'foreplay' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleForeplay('wine')}
            className="game-btn px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 border border-white/12 hover:border-rose-300/45 text-xs font-semibold text-white cursor-pointer"
          >
            Chạm ly vang ngoài ban công
          </button>
          <button
            type="button"
            onClick={() => handleForeplay('pool')}
            className="game-btn px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 border border-white/12 hover:border-rose-300/45 text-xs font-semibold text-white cursor-pointer"
          >
            Ngâm mình hồ bơi ánh trăng
          </button>
          <button
            type="button"
            onClick={() => handleForeplay('hug')}
            className="game-btn px-4 py-3 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 border border-rose-300/45 text-xs font-semibold text-rose-100 cursor-pointer"
          >
            Ôm eo sát từ phía sau
          </button>
        </div>
      )}

      {step === 'touch' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleTouch('neck')}
            className="game-btn px-4 py-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/40 text-xs font-semibold text-rose-100 cursor-pointer"
          >
            Hôn sâu dọc bờ vai & môi
          </button>
          <button
            type="button"
            onClick={() => handleTouch('bath')}
            className="game-btn px-4 py-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/40 text-xs font-semibold text-rose-100 cursor-pointer"
          >
            Bồn tắm nến & cánh hoa hồng
          </button>
          <button
            type="button"
            onClick={() => handleTouch('curtain')}
            className="game-btn px-4 py-3 rounded-xl bg-rose-500/30 hover:bg-rose-500/45 border border-rose-300/55 text-xs font-semibold text-white cursor-pointer"
          >
            Khép rèm lụa & Tắt đèn phòng ngủ
          </button>
        </div>
      )}

      {step === 'kiss' && (
        <button
          type="button"
          onClick={handleSyncKiss}
          className="game-btn w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-500 via-pink-400 to-amber-300 text-stone-950 text-xs sm:text-sm font-black tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_30px_rgba(244,63,94,0.38)]"
        >
          <Heart className="w-4 h-4 fill-current" />
          <span>CHẠM ĐÚNG NHỊP TIM — HÒA QUYỆN ĐÊM NỒNG NHIỆT</span>
        </button>
      )}

      {step === 'climax' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleFinishClimax('passionate')}
            className="game-btn py-3.5 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-amber-400 text-stone-950 text-xs font-black cursor-pointer"
          >
            Đắm chìm nồng nhiệt trọn đêm (+24 Gắn kết · +22 Vui)
          </button>
          <button
            type="button"
            onClick={() => handleFinishClimax('tender')}
            className="game-btn py-3.5 px-4 rounded-xl bg-white/[0.1] hover:bg-white/[0.18] border border-rose-200/35 text-rose-100 text-xs font-bold cursor-pointer"
          >
            Ôm ấp dịu dàng ngủ ngoan (+20 Gắn kết · +16 Năng lượng)
          </button>
        </div>
      )}
    </div>
  );
}
