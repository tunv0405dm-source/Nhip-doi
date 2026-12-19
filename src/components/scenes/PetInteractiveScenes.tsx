import { useEffect, useRef, useState } from 'react';
import { Camera, Droplets, Heart, PawPrint, Sparkles, Wind } from 'lucide-react';
import { ASSETS } from '../../data/catalogs';
import type { GameState } from '../../types/game';
import { playSound } from '../../utils/audio';
import { getPetVisual, HERO_OUTFIT_SPRITES } from '../../utils/presentation';
import { processChromaSprite } from '../ChromaSprite';
import type { SceneCompletionHandler } from './LeisureCanvasGames';

interface PetSceneProps {
  state: GameState;
  onFinish: SceneCompletionHandler;
}

function useSpriteCanvasImage(src: string, cropRegion?: { x: number; y: number; w: number; h: number }): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const cropKey = cropRegion ? `${cropRegion.x},${cropRegion.y},${cropRegion.w},${cropRegion.h}` : '';
  useEffect(() => {
    let alive = true;
    processChromaSprite(src, cropRegion).then((dataUrl) => {
      if (!alive) return;
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.referrerPolicy = 'no-referrer';
      el.onload = () => {
        if (alive) setImg(el);
      };
      el.src = dataUrl;
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, cropKey]);
  return img;
}

// ============================================================================
// 1. PET PARK FETCH GAME — Hero & Real Pet Playing Fetch in Sunset Park
// ============================================================================
export function PetParkFetchGame({ state, onFinish }: PetSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petVis = getPetVisual(state.pet?.id || 'dog');
  const petImg = useSpriteCanvasImage(petVis.src, petVis.cropRegion);
  const heroSpriteSrc = HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull;
  const heroImg = useSpriteCanvasImage(heroSpriteSrc);

  const petImgRef = useRef<HTMLImageElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  petImgRef.current = petImg;
  heroImgRef.current = heroImg;

  const [catches, setCatches] = useState(0);
  const [treats, setTreats] = useState(0);
  const [bubble, setBubble] = useState('Chạm vào bãi cỏ xanh để bạn ném bóng cho bé chạy bắt!');
  const finishedRef = useRef(false);
  const petName = state.pet?.name || 'Thú cưng';
  const isCat = state.pet?.id === 'cat' || state.pet?.id === 'ragdoll';

  const simRef = useRef({
    petX: 220,
    petY: 334,
    facing: 1,
    hopPhase: 0,
    heroThrowAnim: 0,
    state: 'idle' as 'idle' | 'chasing' | 'returning' | 'celebrate',
    ball: {
      active: false,
      x: 158,
      y: 315,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      carried: false,
    },
    bonusTreat: { x: 560, y: 318, active: true },
    particles: [] as { x: number; y: number; vx: number; vy: number; a: number; kind: 'heart' | 'dust' | 'star' }[],
    catches: 0,
    treats: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = new Image();
    bg.crossOrigin = 'anonymous';
    bg.referrerPolicy = 'no-referrer';
    bg.src = ASSETS.scenePetPark;

    let raf = 0;
    let last = performance.now();

    const finishWalk = (catchCount: number, treatCount: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const hasPartner = state.partner.status !== 'single';
      const bonusRep = treatCount >= 1 ? 3 : 2;
      onFinish(
        {
          cost: 0,
          energyCost: 4,
          energyGain: 6,
          happyDelta: 12 + treatCount * 2,
          healthDelta: 7,
          repDelta: bonusRep,
          petBondDelta: 12 + catchCount,
          partnerBondDelta: hasPartner ? 4 : 0,
          logCategory: 'Dạo công viên',
          logText: `Dắt ${petName} ra công viên hoàng hôn chơi ném bóng (${catchCount} lượt bắt cực chuẩn), gắn kết tăng vọt!`,
          logTone: 'emerald',
          headline: `${petName} tung tăng công viên hoàng hôn!`,
          story: `Bạn ném bóng trên thảm cỏ nắng chiều, ${petName} bắt gọn cả ${catchCount} lượt rồi chạy về vẫy đuôi rúc vào chân bạn đầy hạnh phúc.`,
          fxText: `+${12 + catchCount} Gắn kết · +${12 + treatCount * 2} Vui`,
          fxColor: '#34d399',
          sound: 'levelup',
        },
        [
          `+${12 + catchCount} Gắn kết bé`,
          `+${12 + treatCount * 2} Niềm vui`,
          '+7 Sức khỏe',
          `+${bonusRep} Uy tín`,
        ],
        'emerald',
      );
    };

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 430;
      const t = now / 1000;
      const s = simRef.current;

      if (s.heroThrowAnim > 0) {
        s.heroThrowAnim = Math.max(0, s.heroThrowAnim - dt * 2.8);
      }

      // Ball physics
      if (s.ball.active && !s.ball.carried) {
        s.ball.x += s.ball.vx * dt;
        s.ball.y += s.ball.vy * dt;
        s.ball.vz -= 680 * dt;
        s.ball.z += s.ball.vz * dt;
        if (s.ball.z <= 0) {
          s.ball.z = 0;
          if (Math.abs(s.ball.vz) > 55) {
            s.ball.vz = -s.ball.vz * 0.52;
            s.ball.vx *= 0.68;
            s.ball.vy *= 0.68;
            playSound('tap');
          } else {
            s.ball.vz = 0;
            s.ball.vx *= Math.pow(0.08, dt);
            s.ball.vy *= Math.pow(0.08, dt);
          }
        }
        s.ball.x = Math.max(210, Math.min(W - 65, s.ball.x));
        s.ball.y = Math.max(260, Math.min(392, s.ball.y));
      }

      // Pet movement
      const speed = 290;
      if (s.state === 'chasing') {
        const dx = s.ball.x - s.petX;
        const dy = s.ball.y - s.petY;
        const dist = Math.hypot(dx, dy);
        if (dx !== 0) s.facing = dx >= 0 ? 1 : -1;
        s.hopPhase += dt * 16;

        if (Math.random() < dt * 14) {
          s.particles.push({
            x: s.petX - s.facing * 20,
            y: s.petY + 28,
            vx: -s.facing * 35 + (Math.random() - 0.5) * 20,
            vy: -18 - Math.random() * 22,
            a: 0.7,
            kind: 'dust',
          });
        }

        if (dist < 30 && s.ball.z < 52) {
          s.ball.carried = true;
          s.state = 'returning';
          playSound('coin');
          setBubble(isCat ? 'Meo~ bắt dính rồi mang về cho anh!' : 'Gâu gâu! Bắt được bóng rồi mang về cho chủ!');
          for (let i = 0; i < 7; i++) {
            s.particles.push({
              x: s.petX + (Math.random() - 0.5) * 35,
              y: s.petY - 35,
              vx: (Math.random() - 0.5) * 65,
              vy: -55 - Math.random() * 55,
              a: 1,
              kind: 'heart',
            });
          }
        } else if (dist > 1) {
          s.petX += (dx / dist) * speed * dt;
          s.petY += (dy / dist) * speed * dt;
        }
      } else if (s.state === 'returning') {
        const homeX = 220;
        const homeY = 336;
        const dx = homeX - s.petX;
        const dy = homeY - s.petY;
        const dist = Math.hypot(dx, dy);
        if (dx !== 0) s.facing = dx >= 0 ? 1 : -1;
        s.hopPhase += dt * 15;

        if (dist < 24) {
          s.ball.carried = false;
          s.ball.active = false;
          s.catches += 1;
          setCatches(s.catches);
          s.facing = 1;
          for (let i = 0; i < 8; i++) {
            s.particles.push({
              x: s.petX + (Math.random() - 0.5) * 40,
              y: s.petY - 40,
              vx: (Math.random() - 0.5) * 80,
              vy: -70 - Math.random() * 60,
              a: 1,
              kind: 'star',
            });
          }
          if (s.catches >= 3) {
            s.state = 'celebrate';
            setBubble('Tuyệt vời! Hai chủ tớ chơi cực vui!');
            window.setTimeout(() => finishWalk(s.catches, s.treats), 780);
          } else {
            s.state = 'idle';
            s.bonusTreat = {
              x: 360 + Math.random() * 340,
              y: 280 + Math.random() * 90,
              active: true,
            };
            setBubble(`Giỏi quá! Chạm cỏ ném tiếp lượt ${s.catches + 1}/3 nào!`);
          }
        } else if (dist > 1) {
          s.petX += (dx / dist) * (speed * 0.92) * dt;
          s.petY += (dy / dist) * (speed * 0.92) * dt;
        }
      } else if (s.state === 'celebrate') {
        s.hopPhase += dt * 14;
      } else {
        s.hopPhase += dt * 4.5;
      }

      if (
        s.bonusTreat.active &&
        Math.hypot(s.petX - s.bonusTreat.x, s.petY - s.bonusTreat.y) < 46
      ) {
        s.bonusTreat.active = false;
        s.treats += 1;
        setTreats(s.treats);
        playSound('coin');
        for (let i = 0; i < 10; i++) {
          s.particles.push({
            x: s.bonusTreat.x,
            y: s.bonusTreat.y - 10,
            vx: (Math.random() - 0.5) * 110,
            vy: -60 - Math.random() * 90,
            a: 1,
            kind: 'star',
          });
        }
      }

      // --- DRAW SCENE ---
      ctx.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
      }

      // Ambient drifting sunset golden particles
      for (let i = 0; i < 12; i++) {
        const fx = ((t * 24 + i * 79) % (W + 40)) - 20;
        const fy = 120 + Math.sin(t * 1.8 + i) * 55 + (i % 3) * 42;
        ctx.fillStyle = `rgba(254, 240, 138, ${0.35 + Math.sin(t * 3 + i) * 0.2})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Player (Hero) standing on the left park path throwing the ball!
      const loadedHero = heroImgRef.current;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(115, 376, 46, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      const throwLean = Math.sin(s.heroThrowAnim * Math.PI) * 0.14;
      ctx.translate(115, 372);
      ctx.rotate(throwLean);
      if (loadedHero && loadedHero.complete && loadedHero.naturalWidth > 0) {
        const aspect = loadedHero.naturalWidth / Math.max(1, loadedHero.naturalHeight);
        const h = 235;
        const w = Math.min(185, h * aspect);
        ctx.drawImage(loadedHero, -w / 2, -h, w, h);
      }
      ctx.restore();

      // Subtle leash connecting Hero & Pet while idle beside Hero
      if (s.state === 'idle') {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(148, 276);
        ctx.quadraticCurveTo(182, 318, s.petX - 18, s.petY - 10);
        ctx.stroke();

        // Tap meadow hint target
        const pulse = 1 + Math.sin(t * 4.5) * 0.1;
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.8)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(550, 325, 44 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Bonus golden treat biscuit
      if (s.bonusTreat.active) {
        const floatY = Math.sin(t * 4.5) * 6;
        ctx.save();
        ctx.translate(s.bonusTreat.x, s.bonusTreat.y - 16 + floatY);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -5, 24, 10, 5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-11, -5, 5, 0, Math.PI * 2);
        ctx.arc(-11, 5, 5, 0, Math.PI * 2);
        ctx.arc(11, -5, 5, 0, Math.PI * 2);
        ctx.arc(11, 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Pet Sprite with bouncy gallop physics
      const isRunning = s.state === 'chasing' || s.state === 'returning';
      const hopY = isRunning
        ? Math.abs(Math.sin(s.hopPhase)) * 18
        : s.state === 'celebrate'
          ? Math.abs(Math.sin(s.hopPhase)) * 26
          : Math.sin(s.hopPhase) * 3;
      const tilt = isRunning ? Math.sin(s.hopPhase) * 0.1 : 0;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(s.petX, s.petY + 34, 40 - hopY * 0.35, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(s.petX, s.petY - hopY);
      ctx.scale(s.facing, 1);
      ctx.rotate(tilt);

      const loadedPet = petImgRef.current;
      if (loadedPet && loadedPet.complete && loadedPet.naturalWidth > 0) {
        const aspect = loadedPet.naturalWidth / Math.max(1, loadedPet.naturalHeight);
        const drawH = 108;
        const drawW = Math.min(125, drawH * aspect);
        ctx.drawImage(loadedPet, -drawW / 2, -drawH * 0.68, drawW, drawH);
      }

      if (s.ball.carried) {
        ctx.fillStyle = '#bef264';
        ctx.strokeStyle = '#365314';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(28, -20, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Draw Flying Tennis Ball
      if (s.ball.active && !s.ball.carried) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(s.ball.x, s.ball.y + 8, Math.max(4, 11 - s.ball.z * 0.04), 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const by = s.ball.y - s.ball.z;
        ctx.fillStyle = '#bef264';
        ctx.strokeStyle = '#3f6212';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(s.ball.x, by, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Draw Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.a -= dt * 1.1;
        if (pt.a <= 0) {
          s.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.a);
        if (pt.kind === 'heart') {
          ctx.fillStyle = '#fb7185';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText('♥', pt.x, pt.y);
        } else if (pt.kind === 'star') {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('✦', pt.x, pt.y);
        } else {
          ctx.fillStyle = 'rgba(236, 253, 245, 0.7)';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [isCat, onFinish, petName, state.partner.status]);

  const handleThrow = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = simRef.current;
    if (s.state !== 'idle') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tx = Math.max(290, Math.min(735, ((e.clientX - rect.left) / rect.width) * 800));
    const ty = Math.max(262, Math.min(390, ((e.clientY - rect.top) / rect.height) * 430));

    s.heroThrowAnim = 1;
    s.ball.active = true;
    s.ball.carried = false;
    s.ball.x = 158;
    s.ball.y = 310;
    s.ball.z = 82;
    const flightTime = 0.72;
    s.ball.vx = (tx - s.ball.x) / flightTime;
    s.ball.vy = (ty - s.ball.y) / flightTime;
    s.ball.vz = 250;
    s.state = 'chasing';
    setBubble(`Bạn vừa ném bóng — ${petName} lao như bay ra bãi cỏ!`);
    playSound('tap');
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={430}
        onPointerDown={handleThrow}
        className="w-full aspect-[16/9] max-h-[58vh] object-cover rounded-2xl border border-white/10 cursor-pointer touch-none block"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-white">{bubble}</p>
          <p className="text-[11.5px] text-stone-400 mt-0.5 tabular-nums">
            Lượt bắt bóng: <span className="text-emerald-300 font-semibold">{catches}/3</span> · Bánh thưởng nhặt được: <span className="text-amber-200 font-semibold">{treats}</span>
          </p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
          <PawPrint className="w-3.5 h-3.5" />
          Chạm bãi cỏ để ném bóng
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 2. PET SPA STUDIO — Live Sponge Scrub -> Brass Shower Rinse -> Hair Dryer -> Camera Frame
// ============================================================================
export function PetSpaCanvas({ state, onFinish }: PetSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petVis = getPetVisual(state.pet?.id || 'dog');
  const petImg = useSpriteCanvasImage(petVis.src, petVis.cropRegion);
  const petImgRef = useRef<HTMLImageElement | null>(null);
  petImgRef.current = petImg;

  const [step, setStep] = useState<'scrub' | 'rinse' | 'dry' | 'photo'>('scrub');
  const [progress, setProgress] = useState(0);
  const [flash, setFlash] = useState(false);
  const stepRef = useRef<'scrub' | 'rinse' | 'dry' | 'photo'>('scrub');
  const rubbingRef = useRef(false);
  const finishedRef = useRef(false);
  const petName = state.pet?.name || 'Thú cưng';

  stepRef.current = step;

  const spaRef = useRef({
    pointerX: 400,
    pointerY: 220,
    pointerActive: false,
    bubbles: [] as { x: number; y: number; r: number; vx: number; vy: number; a: number }[],
    drops: [] as { x: number; y: number; vx: number; vy: number; a: number }[],
    winds: [] as { x: number; y: number; vx: number; vy: number; a: number }[],
    sparkles: [] as { x: number; y: number; a: number; s: number }[],
    wiggle: 0,
    scrubAmt: 0,
    rinseAmt: 0,
    dryAmt: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bg = new Image();
    bg.crossOrigin = 'anonymous';
    bg.referrerPolicy = 'no-referrer';
    bg.src = ASSETS.scenePetSpa;

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 430;
      const t = now / 1000;
      const s = spaRef.current;
      s.wiggle *= 0.9;

      ctx.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
        ctx.fillStyle = 'rgba(18, 14, 12, 0.2)';
        ctx.fillRect(0, 0, W, H);
      }

      // Draw Pet centered directly inside the ceramic grooming bath tub
      const px = W * 0.49;
      const py = H * 0.67;
      const loaded = petImgRef.current;
      ctx.save();
      ctx.translate(px, py + Math.sin(t * 3.2) * 3);
      ctx.rotate(Math.sin(t * 24) * s.wiggle * 0.08);
      if (loaded && loaded.complete && loaded.naturalWidth > 0) {
        const aspect = loaded.naturalWidth / Math.max(1, loaded.naturalHeight);
        const h = 230;
        const w = Math.min(255, h * aspect);
        ctx.drawImage(loaded, -w / 2, -h * 0.72, w, h);
      }
      ctx.restore();

      // Soap Bubbles
      for (let i = s.bubbles.length - 1; i >= 0; i--) {
        const b = s.bubbles[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (stepRef.current === 'rinse') b.a -= dt * 1.9;
        else if (stepRef.current === 'dry' || stepRef.current === 'photo') b.a -= dt * 3;
        else b.a -= dt * 0.1;
        if (b.a <= 0) {
          s.bubbles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.a);
        const bgGrad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 1, b.x, b.y, b.r);
        bgGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
        bgGrad.addColorStop(0.7, 'rgba(186,230,253,0.45)');
        bgGrad.addColorStop(1, 'rgba(244,114,182,0.28)');
        ctx.fillStyle = bgGrad;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Rinse water drops
      for (let i = s.drops.length - 1; i >= 0; i--) {
        const d = s.drops[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.a -= dt * 1.5;
        if (d.a <= 0) {
          s.drops.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(125, 211, 252, ${d.a})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.vx * 0.04, d.y + 18);
        ctx.stroke();
      }

      // Warm blow-dryer wind streams
      for (let i = s.winds.length - 1; i >= 0; i--) {
        const w = s.winds[i];
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.a -= dt * 1.8;
        if (w.a <= 0) {
          s.winds.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(254, 240, 138, ${w.a * 0.8})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(w.x - 26, w.y + 6);
        ctx.stroke();
      }

      // Fur shine sparkles during dry & photo
      if ((stepRef.current === 'dry' || stepRef.current === 'photo') && Math.random() < dt * 14) {
        s.sparkles.push({
          x: px + (Math.random() - 0.5) * 200,
          y: py - 50 + (Math.random() - 0.5) * 180,
          a: 1,
          s: 12 + Math.random() * 12,
        });
      }
      for (let i = s.sparkles.length - 1; i >= 0; i--) {
        const sp = s.sparkles[i];
        sp.a -= dt * 1.2;
        if (sp.a <= 0) {
          s.sparkles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(254, 240, 138, ${sp.a})`;
        ctx.font = `bold ${Math.round(sp.s)}px sans-serif`;
        ctx.fillText('✦', sp.x, sp.y);
      }

      // DRAW REAL GROOMING TOOL AT CURSOR/FINGER!
      if (stepRef.current === 'scrub') {
        // Yellow Spa Sponge
        ctx.save();
        ctx.translate(s.pointerX, s.pointerY);
        ctx.rotate(-0.2);
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-28, -18, 56, 36, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(-10, -4, 3.5, 0, Math.PI * 2);
        ctx.arc(8, 5, 4, 0, Math.PI * 2);
        ctx.arc(14, -6, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (stepRef.current === 'rinse') {
        // Brushed Brass Shower Head
        ctx.save();
        ctx.translate(s.pointerX, s.pointerY - 26);
        ctx.rotate(0.45);
        ctx.fillStyle = '#d4af37';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(12, -8, 48, 14, 6);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-6, 0, 22, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (stepRef.current === 'dry') {
        // Sleek Dyson-style Hair Dryer
        ctx.save();
        ctx.translate(s.pointerX + 42, s.pointerY);
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-28, -16, 52, 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-32, -13, 6, 22);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.roundRect(-2, 12, 16, 40, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (stepRef.current === 'photo') {
        // Studio Camera Viewfinder Frame around sparkling pet!
        const fx = 215;
        const fy = 48;
        const fw = 370;
        const fh = 325;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 3;
        const corner = 28;
        // 4 corners
        ctx.beginPath();
        ctx.moveTo(fx, fy + corner); ctx.lineTo(fx, fy); ctx.lineTo(fx + corner, fy);
        ctx.moveTo(fx + fw - corner, fy); ctx.lineTo(fx + fw, fy); ctx.lineTo(fx + fw, fy + corner);
        ctx.moveTo(fx, fy + fh - corner); ctx.lineTo(fx, fy + fh); ctx.lineTo(fx + corner, fy + fh);
        ctx.moveTo(fx + fw - corner, fy + fh); ctx.lineTo(fx + fw, fy + fh); ctx.lineTo(fx + fw, fy + fh - corner);
        ctx.stroke();
        // Focus crosshair
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(W / 2 - 22, H / 2 - 22, 44, 44);
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('AF-LOCK · STUDIO 50mm f/1.4', fx + 12, fy + 20);
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const applyTouch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 430;
    const s = spaRef.current;
    s.pointerX = x;
    s.pointerY = y;
    s.pointerActive = true;

    if (!rubbingRef.current) return;

    if (stepRef.current === 'scrub') {
      s.wiggle = 1;
      for (let i = 0; i < 3; i++) {
        s.bubbles.push({
          x: x + (Math.random() - 0.5) * 40,
          y: y + (Math.random() - 0.5) * 32,
          r: 8 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 22,
          vy: -16 - Math.random() * 26,
          a: 0.95,
        });
      }
      s.scrubAmt = Math.min(100, s.scrubAmt + 5.2);
      setProgress(Math.round(s.scrubAmt));
      if (s.scrubAmt >= 100) {
        playSound('coin');
        setStep('rinse');
        setProgress(0);
      }
    } else if (stepRef.current === 'rinse') {
      s.wiggle = 0.7;
      for (let i = 0; i < 5; i++) {
        s.drops.push({
          x: x - 14 + (Math.random() - 0.5) * 36,
          y: y - 10,
          vx: -35 + (Math.random() - 0.5) * 30,
          vy: 280 + Math.random() * 110,
          a: 0.92,
        });
      }
      s.rinseAmt = Math.min(100, s.rinseAmt + 5.8);
      setProgress(Math.round(s.rinseAmt));
      if (s.rinseAmt >= 100) {
        playSound('coin');
        setStep('dry');
        setProgress(0);
      }
    } else if (stepRef.current === 'dry') {
      s.wiggle = 0.8;
      for (let i = 0; i < 3; i++) {
        s.winds.push({
          x: x + 8,
          y: y + (Math.random() - 0.5) * 24,
          vx: -240 - Math.random() * 90,
          vy: (Math.random() - 0.5) * 30,
          a: 0.95,
        });
      }
      s.dryAmt = Math.min(100, s.dryAmt + 6.2);
      setProgress(Math.round(s.dryAmt));
      if (s.dryAmt >= 100) {
        playSound('levelup');
        setStep('photo');
        setProgress(100);
      }
    }
  };

  const handleTakePhoto = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFlash(true);
    playSound('levelup');
    window.setTimeout(() => setFlash(false), 260);
    window.setTimeout(() => {
      onFinish(
        {
          cost: 2.5,
          energyCost: 4,
          happyDelta: 12,
          repDelta: 4,
          petBondDelta: 16,
          logCategory: 'Spa Thú cưng',
          logText: `Tự tay tắm tạo bọt, xả vòi sen ấm, sấy bông mượt và chụp ảnh studio cho ${petName}!`,
          logTone: 'emerald',
          headline: `${petName} tỏa sáng sau buổi Spa VIP!`,
          story: `Bộ lông thơm tinh dầu bồng bềnh sau khi sấy khiến ${petName} tạo dáng siêu đáng yêu trước ống kính studio!`,
          fxText: '+16 Gắn kết · +12 Vui',
          fxColor: '#34d399',
          sound: 'levelup',
        },
        ['+16 Gắn kết bé', '+12 Niềm vui', '+4 Uy tín'],
        'emerald',
      );
    }, 520);
  };

  return (
    <div className="relative w-full select-none">
      <div className="relative overflow-hidden rounded-2xl border border-white/10">
        <canvas
          ref={canvasRef}
          width={800}
          height={430}
          onPointerDown={(e) => {
            rubbingRef.current = true;
            applyTouch(e);
          }}
          onPointerMove={applyTouch}
          onPointerUp={() => {
            rubbingRef.current = false;
          }}
          onPointerLeave={() => {
            rubbingRef.current = false;
          }}
          className="w-full aspect-[16/9] max-h-[58vh] object-cover cursor-none touch-none block"
        />
        {flash && <div className="absolute inset-0 bg-white/95 pointer-events-none transition-opacity" />}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-white flex items-center gap-1.5">
              {step === 'scrub' && <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
              {step === 'rinse' && <Droplets className="w-3.5 h-3.5 text-sky-300" />}
              {step === 'dry' && <Wind className="w-3.5 h-3.5 text-amber-200" />}
              {step === 'photo' && <Camera className="w-3.5 h-3.5 text-emerald-300" />}
              {step === 'scrub'
                ? `Bước 1/4 · Giữ & chà bông tắm xà phòng lên ${petName}`
                : step === 'rinse'
                  ? 'Bước 2/4 · Giữ & di chuyển vòi sen ấm rửa sạch bọt'
                  : step === 'dry'
                    ? 'Bước 3/4 · Giữ & di chuyển máy sấy làm bông mượt lông'
                    : `Bước 4/4 · Khung máy ảnh đã khóa nét ${petName} — Chụp ngay!`}
            </span>
            <span className="text-amber-200 font-semibold tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-emerald-300 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {step === 'photo' && (
          <button
            type="button"
            onClick={handleTakePhoto}
            className="game-btn px-5 py-2.5 rounded-xl bg-[#f5efe2] hover:bg-white text-stone-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            CHỤP ẢNH STUDIO
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. PET TRICK TRAINER — 3D Hoop Jump, Orbital 360° Spin, & Airborne Treat Catch!
// ============================================================================
const TRICKS = [
  { id: 'jump', label: 'Nhảy qua vòng sáng', icon: '◎' },
  { id: 'spin', label: 'Xoay vòng 360°', icon: '↻' },
  { id: 'treat', label: 'Ném bánh bắt trên không', icon: '✦' },
] as const;

export function PetTrainingStage({ state, onFinish }: PetSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petVis = getPetVisual(state.pet?.id || 'dog');
  const petImg = useSpriteCanvasImage(petVis.src, petVis.cropRegion);
  const heroSpriteSrc = HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull;
  const heroImg = useSpriteCanvasImage(heroSpriteSrc);

  const petImgRef = useRef<HTMLImageElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  petImgRef.current = petImg;
  heroImgRef.current = heroImg;

  const [completedTricks, setCompletedTricks] = useState<string[]>([]);
  const [caption, setCaption] = useState(`Ra hiệu 3 động tác để huấn luyện ${state.pet?.name || 'bé'} biểu diễn ngay trên sân!`);
  const finishedRef = useRef(false);
  const petName = state.pet?.name || 'Thú cưng';

  const animRef = useRef({
    activeTrick: null as null | 'jump' | 'spin' | 'treat',
    prog: 0,
    stars: [] as { x: number; y: number; vx: number; vy: number; a: number }[],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bg = new Image();
    bg.crossOrigin = 'anonymous';
    bg.referrerPolicy = 'no-referrer';
    bg.src = ASSETS.scenePetPark;

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const W = 800;
      const H = 410;
      const t = now / 1000;
      const a = animRef.current;

      if (a.activeTrick) {
        a.prog += dt * 0.95;
        if (a.prog >= 1) {
          a.activeTrick = null;
          a.prog = 0;
        }
      }

      ctx.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, W, H);
        ctx.fillStyle = 'rgba(10, 14, 18, 0.25)';
        ctx.fillRect(0, 0, W, H);
      }

      // Draw Hero Trainer standing on left
      const loadedHero = heroImgRef.current;
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(130, 362, 44, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      if (loadedHero && loadedHero.complete && loadedHero.naturalWidth > 0) {
        const aspect = loadedHero.naturalWidth / Math.max(1, loadedHero.naturalHeight);
        const h = 225;
        const w = Math.min(180, h * aspect);
        ctx.drawImage(loadedHero, 130 - w / 2, 360 - h, w, h);
      }

      // Back half of glowing Agility Hoop during 'jump'
      if (a.activeTrick === 'jump') {
        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(470, 215, 36, 92, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.restore();
      }

      // Pet transform matching exact trick
      let px = 470;
      let py = 315;
      let rot = 0;
      if (a.activeTrick === 'jump') {
        px = 290 + a.prog * 360;
        py = 315 - Math.sin(a.prog * Math.PI) * 145;
        rot = Math.sin(a.prog * Math.PI * 2) * 0.24;
      } else if (a.activeTrick === 'spin') {
        py = 315 - Math.sin(a.prog * Math.PI) * 90;
        rot = a.prog * Math.PI * 2;
      } else if (a.activeTrick === 'treat') {
        // Pet leaps cleanly to intercept biscuit at mid-arc (prog ~ 0.55)
        const jumpWindow = Math.max(0, 1 - Math.abs(a.prog - 0.55) * 3.2);
        py = 315 - jumpWindow * 115;
      } else {
        py = 315 + Math.sin(t * 3.5) * 4;
      }

      // Orbital Golden Swirl Ribbon during 'spin'
      if (a.activeTrick === 'spin') {
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(px, py - 24, 76, a.prog * Math.PI * 3, a.prog * Math.PI * 3 + Math.PI * 1.25);
        ctx.stroke();
        ctx.restore();
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(px, 348, 48, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pet Sprite
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      const loaded = petImgRef.current;
      if (loaded && loaded.complete && loaded.naturalWidth > 0) {
        const aspect = loaded.naturalWidth / Math.max(1, loaded.naturalHeight);
        const h = 148;
        const w = Math.min(172, h * aspect);
        ctx.drawImage(loaded, -w / 2, -h * 0.72, w, h);
      }
      ctx.restore();

      // Front half of Agility Hoop (gives true 3D pass-through depth!)
      if (a.activeTrick === 'jump') {
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 8;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.ellipse(470, 215, 36, 92, 0, Math.PI / 2, (Math.PI * 3) / 2);
        ctx.stroke();
        ctx.restore();
      }

      // Flying Golden Biscuit arcing from Hero's hand into pet's mouth during 'treat'!
      if (a.activeTrick === 'treat' && a.prog < 0.56) {
        const frac = a.prog / 0.56;
        const bx = 172 + (470 - 172) * frac;
        const by = 245 - Math.sin(frac * Math.PI) * 145;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(frac * Math.PI * 4);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -5, 24, 10, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Star confetti
      for (let i = a.stars.length - 1; i >= 0; i--) {
        const st = a.stars[i];
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.vy += 180 * dt;
        st.a -= dt * 1.1;
        if (st.a <= 0) {
          a.stars.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(253, 224, 71, ${st.a})`;
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('✦', st.x, st.y);
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const performTrick = (id: 'jump' | 'spin' | 'treat', label: string) => {
    if (animRef.current.activeTrick) return;
    animRef.current.activeTrick = id;
    animRef.current.prog = 0;
    playSound('coin');
    for (let i = 0; i < 16; i++) {
      animRef.current.stars.push({
        x: 470 + (Math.random() - 0.5) * 140,
        y: 220 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 180,
        vy: -90 - Math.random() * 120,
        a: 1,
      });
    }
    setCaption(`${petName} thực hiện "${label}" siêu chuẩn xác!`);
    const next = completedTricks.includes(id) ? completedTricks : [...completedTricks, id];
    setCompletedTricks(next);
    if (next.length >= 3 && !finishedRef.current) {
      finishedRef.current = true;
      window.setTimeout(() => {
        onFinish(
          {
            cost: 1.5,
            energyCost: 5,
            happyDelta: 11,
            repDelta: 4,
            petBondDelta: 15,
            logCategory: 'Huấn luyện thú cưng',
            logText: `${petName} biểu diễn trọn bộ nhảy vòng sáng, xoay 360° và bắt bánh thưởng trên không!`,
            logTone: 'emerald',
            headline: `${petName} — Ngôi sao thông minh nhất phố!`,
            story: `${petName} nhảy xuyên vòng sáng, xoay 360° giữa không trung rồi đớp gọn chiếc bánh thưởng bạn tung ra trong tiếng vỗ tay rào rào.`,
            fxText: '+15 Gắn kết · +4 Uy tín',
            fxColor: '#34d399',
            sound: 'levelup',
          },
          ['+15 Gắn kết bé', '+11 Niềm vui', '+4 Uy tín'],
          'emerald',
        );
      }, 1050);
    }
  };

  return (
    <div className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        width={800}
        height={410}
        className="w-full aspect-[16/9] max-h-[56vh] object-cover rounded-2xl border border-white/10 block"
      />
      <div className="mt-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs px-1">
          <span className="font-semibold text-white">{caption}</span>
          <span className="text-amber-200 font-semibold tabular-nums flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 fill-current" />
            {completedTricks.length}/3 động tác
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {TRICKS.map((tr) => {
            const done = completedTricks.includes(tr.id);
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => performTrick(tr.id, tr.label)}
                className={`game-btn px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  done
                    ? 'bg-emerald-400/20 border-emerald-300/45 text-emerald-200'
                    : 'bg-white/[0.06] hover:bg-white/[0.14] border-white/12 text-white'
                }`}
              >
                <span>{tr.icon}</span>
                <span className="truncate">{tr.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
