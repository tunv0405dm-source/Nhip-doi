import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  Briefcase,
  Camera,
  Car,
  Clock,
  Compass,
  Flame,
  Heart,
  Home,
  Minus,
  Music,
  Pause,
  PawPrint,
  Play,
  Plus,
  Shirt,
  Smartphone,
  Smile,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { ASSETS } from '../data/catalogs';
import type {
  ActiveDrawer,
  GameState,
  LifestyleFocus,
  RelationshipFocus,
  SceneMode,
  StageInteraction,
} from '../types/game';
import {
  buildStageViewModel,
  buildStatGuide,
  HERO_OUTFIT_SPRITES,
  PARTNER_OUTFIT_SPRITES,
  type StatGuideKey,
} from '../utils/presentation';
import { ChromaSprite, preloadChromaSprites } from './ChromaSprite';
import { MONTHLY_PLAY_LIMIT } from './WeekendModal';

interface LifeStageProps {
  state: GameState;
  speech: string;
  speechNonce: number;
  sceneMode: SceneMode;
  soundOn: boolean;
  musicOn: boolean;
  autoPlay: boolean;
  autoPausedByModal: boolean;
  monthTickKey: number;
  autoIntervalMs: number;
  panelOpen?: boolean;
  unreadInboxCount?: number;
  interaction: StageInteraction | null;
  onChangeSceneMode: (mode: SceneMode) => void;
  onOpenDrawer: (
    drawer: ActiveDrawer,
    relFocus?: RelationshipFocus,
    lifestyleFocus?: LifestyleFocus,
  ) => void;
  onTapHero: () => void;
  onInteractPartner: () => void;
  onOpenIntimatePartner: () => void;
  onInteractPet: () => void;
  onAdvanceMonth: () => void;
  onToggleAutoPlay: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export function LifeStage({
  state,
  speech,
  speechNonce,
  sceneMode,
  soundOn,
  musicOn,
  autoPlay,
  autoPausedByModal,
  monthTickKey,
  autoIntervalMs,
  panelOpen = false,
  unreadInboxCount = 0,
  interaction,
  onChangeSceneMode,
  onOpenDrawer,
  onTapHero,
  onInteractPartner,
  onOpenIntimatePartner,
  onInteractPet,
  onAdvanceMonth,
  onToggleAutoPlay,
  onToggleSound,
  onToggleMusic,
}: LifeStageProps) {
  const vm = buildStageViewModel(state, sceneMode);
  const [openStatGuide, setOpenStatGuide] = useState<StatGuideKey | null>(null);

  // Quietly preload full-body outfits & pet sheets so switching outfits/pets on stage is 0ms instant
  useEffect(() => {
    preloadChromaSprites([
      ...Object.values(HERO_OUTFIT_SPRITES),
      ...Object.values(PARTNER_OUTFIT_SPRITES),
      ASSETS.spritePetsTrio,
      ASSETS.spritePetsQuad,
    ]);
  }, []);

  // Close hidden stat guide whenever a modal opens or Escape is pressed
  useEffect(() => {
    if (autoPausedByModal && openStatGuide) {
      setOpenStatGuide(null);
    }
  }, [autoPausedByModal, openStatGuide]);

  useEffect(() => {
    if (!openStatGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenStatGuide(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openStatGuide]);

  const cycleScene = () => {
    const order: SceneMode[] = ['auto', 'office', 'road'];
    const idx = order.indexOf(sceneMode);
    onChangeSceneMode(order[(idx + 1) % order.length]);
  };

  const toggleStatGuide = (key: StatGuideKey) => {
    setOpenStatGuide((prev) => (prev === key ? null : key));
  };

  const isFlowing = autoPlay && !autoPausedByModal && !state.gameOver;
  const isPartnerInteracting = interaction?.kind === 'partner';
  const isPetInteracting = interaction?.kind === 'pet';
  const hasPartner = Boolean(vm.partner.profile && vm.partnerFullSprite);
  const showVehicleInScene = vm.hasVehicle && sceneMode !== 'road' && sceneMode !== 'office';
  const activeGuide = openStatGuide ? buildStatGuide(state, openStatGuide) : null;
  const weekendLeft = Math.max(
    0,
    MONTHLY_PLAY_LIMIT - (state.weekendActionsMonth === state.totalMonths ? state.weekendActionsUsed : 0),
  );

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#090b10] text-[#f7f5f0]">
      {/* 1. LAYER 0 — FULL-BLEED HOUSE ENVIRONMENT (CHANGES DYNAMICALLY WITH PURCHASED/RENTED HOME) */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src={vm.bgSrc}
          alt={vm.sceneCaption}
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-all duration-1000 scale-[1.01]"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-b transition-colors duration-1000 ${vm.season.scrimClass}`}
        />
        <div className="absolute inset-x-0 bottom-0 h-[34dvh] bg-gradient-to-t from-[#07090e]/92 via-[#07090e]/45 to-transparent" />
      </div>

      {/* Dismiss backdrop when a hidden stat guide popover is open */}
      {openStatGuide && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setOpenStatGuide(null)}
          aria-hidden="true"
        />
      )}

      {/* 2. LAYER 1 — OWNED VEHICLE INTEGRATED INTO THE BACKGROUND SCENE (FEATHERED, ZERO BOX CARD) */}
      {showVehicleInScene && (
        <button
          type="button"
          onClick={() => onOpenDrawer('lifestyle', undefined, 'car')}
          title={`Xe hiện tại: ${vm.carName} — Chạm để đổi xe`}
          className={`group absolute bottom-[14dvh] sm:bottom-[15dvh] right-[2%] sm:right-[6%] lg:right-[10%] z-10 w-[52vw] max-w-[310px] sm:w-[40vw] sm:max-w-[440px] aspect-[16/10] cursor-pointer focus:outline-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] ${
            panelOpen ? 'lg:-translate-x-[36vw] lg:opacity-80' : ''
          }`}
        >
          <div className="relative w-full h-full vehicle-backdrop-mask overflow-hidden">
            <img
              src={vm.carThumb}
              alt={vm.carName}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-92 group-hover:opacity-100 transition-opacity duration-500"
            />
          </div>
          <div className="absolute bottom-2 right-5 text-right pointer-events-none">
            <span className="text-[10.5px] sm:text-xs font-semibold text-stone-100/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              {vm.carShortName}
            </span>
          </div>
        </button>
      )}

      {/* 3. LAYER 2 — FULL-SCREEN STANDING PROTAGONIST OR INTIMATE HUGGING COUPLE */}
      <div
        className={`absolute inset-x-0 bottom-[110px] sm:bottom-[116px] z-20 flex items-end justify-center pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          panelOpen ? 'lg:-translate-x-[19vw]' : 'translate-x-0'
        }`}
      >
        <div className="relative flex flex-col items-center">
          {/* Soft warm editorial backlight halo behind standing character / couple */}
          <div
            className={`absolute -inset-x-20 bottom-6 h-[54dvh] rounded-full pointer-events-none transition-all duration-700 ${
              hasPartner && isPartnerInteracting ? 'anim-candle-glow' : 'opacity-75'
            }`}
            style={{
              background: hasPartner
                ? isPartnerInteracting
                  ? 'radial-gradient(ellipse at center, rgba(251,113,133,0.32) 0%, rgba(245,212,140,0.16) 44%, transparent 72%)'
                  : 'radial-gradient(ellipse at center, rgba(251,146,160,0.18) 0%, rgba(245,212,140,0.1) 42%, transparent 72%)'
                : 'radial-gradient(ellipse at center, rgba(245,212,140,0.14) 0%, transparent 70%)',
            }}
          />

          {/* Grounded realistic floor shadow directly beneath shoes */}
          <div
            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/62 blur-xl pointer-events-none ${
              hasPartner ? 'w-56 sm:w-72 h-7' : 'w-40 sm:w-52 h-6'
            }`}
          />

          {/* Live Romantic / Interaction Speech Bubbles */}
          {interaction && (
            <div
              key={`hero-line-${interaction.id}`}
              className="anim-bubble absolute top-[3%] sm:top-[4%] -left-6 sm:-left-28 z-30 max-w-[170px] sm:max-w-[220px] px-3 py-1.5 rounded-2xl bg-[#f5efe2]/95 text-stone-950 text-[10.5px] sm:text-xs font-semibold leading-snug shadow-2xl pointer-events-none"
            >
              “{interaction.heroLine}”
            </div>
          )}

          {hasPartner && isPartnerInteracting && interaction && (
            <div
              key={`partner-line-${interaction.id}`}
              className="anim-bubble absolute top-[12%] sm:top-[13%] -right-6 sm:-right-28 z-30 max-w-[170px] sm:max-w-[220px] px-3 py-1.5 rounded-2xl bg-rose-950/92 border border-rose-300/45 text-rose-100 text-[10.5px] sm:text-xs font-medium leading-snug shadow-2xl pointer-events-none"
            >
              “{interaction.otherLine}”
            </div>
          )}

          {/* Rising Hearts Burst on Couple Embrace */}
          {hasPartner && isPartnerInteracting && (
            <div
              key={`hearts-${interaction?.id}`}
              className="anim-heart-rise absolute top-[18%] left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 pointer-events-none"
            >
              <Heart className="w-5 h-5 text-rose-300 fill-rose-400 drop-shadow" />
              <Heart className="w-4 h-4 text-amber-200 fill-amber-200 -mt-5 drop-shadow" />
              <Heart className="w-5 h-5 text-pink-300 fill-pink-400 drop-shadow" />
            </div>
          )}

          {/* Full-Body Interactive Character / Couple Sprite with Independent Living Sway & Sensual Lean-In */}
          <button
            type="button"
            onClick={() => {
              if (hasPartner) onInteractPartner();
              else onTapHero();
            }}
            title={
              hasPartner && vm.partner.profile
                ? `Chạm để ôm eo & hôn ${vm.partner.profile.name}`
                : `Chạm để trò chuyện cùng ${state.name}`
            }
            className="pointer-events-auto relative focus:outline-none cursor-pointer group"
          >
            <div className="relative flex items-end justify-center">
              <div
                key={`hero-motion-${vm.outfitId}-${
                  isPartnerInteracting ? interaction?.id : hasPartner ? 'idle' : speechNonce
                }`}
                className={
                  isPartnerInteracting
                    ? 'anim-hero-lean'
                    : !hasPartner && speechNonce > 0
                      ? 'anim-hero-alive'
                      : 'anim-hero-alive'
                }
              >
                <ChromaSprite
                  src={vm.heroFullSprite}
                  alt={`${state.name} — ${vm.outfitName}`}
                  className={`relative z-10 w-auto object-contain select-none transition-transform duration-300 group-hover:scale-[1.015] ${
                    hasPartner
                      ? 'h-[56dvh] sm:h-[67dvh] max-h-[620px] max-w-[46vw]'
                      : 'h-[60dvh] sm:h-[70dvh] max-h-[640px] max-w-[76vw]'
                  }`}
                  style={{
                    filter: 'drop-shadow(0 20px 28px rgba(0, 0, 0, 0.56))',
                  }}
                />
              </div>
              {hasPartner && vm.partnerFullSprite && vm.partner.profile && (
                <div
                  key={`partner-motion-${vm.partner.profile.id}-${vm.partnerOutfitId}-${
                    isPartnerInteracting ? interaction?.id : 'idle'
                  }`}
                  className={`relative z-20 -ml-11 sm:-ml-16 ${
                    isPartnerInteracting ? 'anim-partner-lean' : 'anim-partner-alive'
                  }`}
                >
                  <ChromaSprite
                    src={vm.partnerFullSprite}
                    alt={`${vm.partner.profile.name} — ${vm.partnerOutfitName}`}
                    className="h-[53dvh] sm:h-[64dvh] max-h-[590px] max-w-[46vw] w-auto object-contain select-none transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{
                      filter: 'drop-shadow(0 20px 28px rgba(0, 0, 0, 0.58))',
                    }}
                  />
                </div>
              )}
            </div>
          </button>

          {/* Subtle Direct Couple Sensual Action Strip Right Under Their Feet */}
          {hasPartner && vm.partner.profile && (
            <div className="pointer-events-auto relative z-30 -mt-3 flex items-center gap-1.5 rounded-full bg-black/52 backdrop-blur-xl border border-rose-200/20 px-1.5 py-1 shadow-[0_12px_32px_rgba(0,0,0,0.6)]">
              <button
                type="button"
                onClick={onInteractPartner}
                className="game-btn px-2.5 py-1 rounded-full hover:bg-rose-400/20 text-[10.5px] font-semibold text-rose-100 inline-flex items-center gap-1 cursor-pointer"
              >
                <Heart className="w-3 h-3 text-rose-300 fill-rose-300/70" />
                <span>Ôm eo &amp; Hôn</span>
              </button>
              <span className="w-px h-3 bg-white/15" />
              <button
                type="button"
                onClick={onOpenIntimatePartner}
                className="game-btn px-2.5 py-1 rounded-full bg-rose-500/30 hover:bg-rose-500/45 text-[10.5px] font-bold text-rose-100 inline-flex items-center gap-1 cursor-pointer"
              >
                <Flame className="w-3 h-3 text-amber-200" />
                <span>Cảnh 18+</span>
              </button>
            </div>
          )}

          {/* 4. LAYER 3 — PET STANDING DIRECTLY AT THEIR FEET */}
          {vm.pet.owned && (
            <button
              type="button"
              onClick={onInteractPet}
              title={`Vuốt ve ${vm.pet.name}`}
              className={`pointer-events-auto group absolute -bottom-1.5 z-30 cursor-pointer focus:outline-none ${
                hasPartner ? '-left-3 sm:-left-14' : '-left-8 sm:-left-20'
              }`}
            >
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-20 sm:w-28 h-4 rounded-full bg-black/58 blur-md pointer-events-none" />

              {isPetInteracting && interaction && (
                <div
                  key={`pet-msg-${interaction.id}`}
                  className="anim-bubble absolute -top-12 left-1/2 -translate-x-1/2 w-44 px-2.5 py-1.5 rounded-2xl bg-emerald-950/92 border border-emerald-300/45 text-[10.5px] text-emerald-100 font-medium shadow-xl pointer-events-none text-center leading-snug"
                >
                  {interaction.otherLine}
                </div>
              )}

              {isPetInteracting && (
                <div
                  key={`paw-${interaction?.id}`}
                  className="anim-heart-rise absolute -top-4 right-1 pointer-events-none flex items-center gap-0.5 text-emerald-300"
                >
                  <PawPrint className="w-4 h-4 fill-emerald-300/70" />
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                </div>
              )}

              <div
                key={isPetInteracting ? `pet-${interaction?.id}` : `pet-${vm.pet.id}`}
                className={isPetInteracting ? 'anim-nuzzle' : 'anim-hop'}
              >
                <ChromaSprite
                  src={vm.pet.spriteSrc}
                  cropRegion={vm.pet.cropRegion}
                  alt={vm.pet.name}
                  className="h-[15.5dvh] sm:h-[20dvh] max-h-[168px] w-auto object-contain select-none transition-transform duration-200 group-hover:scale-105"
                  style={{
                    filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.62))',
                  }}
                />
              </div>
            </button>
          )}
        </div>
      </div>

      {/* 5. LAYER 4 — TOP BAR WITH HIDDEN TAP-TO-REVEAL STAT GUIDES */}
      <div className="absolute top-3.5 inset-x-3.5 sm:top-6 sm:inset-x-7 z-40 flex items-start justify-between gap-2 pointer-events-none">
        {/* Top-Left: Name, Age · Month, House/Outfit & 4 Interactive Hairline Aura Bars */}
        <div className="pointer-events-auto relative min-w-0 flex-1 space-y-1">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="font-display text-xl sm:text-3xl font-semibold tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)] leading-none truncate">
                {state.name}
                {hasPartner && vm.partner.profile && (
                  <span className="text-rose-200 font-normal text-base sm:text-xl">
                    {' '}
                    &amp; {vm.partner.profile.name}
                  </span>
                )}
              </h1>
              <span className="text-[11px] sm:text-xs font-medium text-amber-200/95 tracking-wide drop-shadow shrink-0 tabular-nums">
                Tuổi {state.age} · Tháng {state.month}
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-stone-200/90 mt-1 drop-shadow truncate">
              {vm.houseShortName} · {vm.outfitName} · {vm.season.name}
            </div>
          </div>

          {/* 4 Tappable Minimal Aura Bars — tap any to open hidden Apple-glass Guide */}
          <div className="flex items-center gap-1.5 sm:gap-2 pt-0.5">
            <AuraHairline
              icon={<Activity className="w-3.5 h-3.5 text-rose-300" />}
              pct={state.health}
              fillClass="bg-rose-300"
              title="Sức khỏe — Chạm để xem cách tăng / giảm"
              active={openStatGuide === 'health'}
              onClick={() => toggleStatGuide('health')}
            />
            <AuraHairline
              icon={<Smile className="w-3.5 h-3.5 text-amber-200" />}
              pct={state.happy}
              fillClass="bg-amber-200"
              title="Niềm vui — Chạm để xem cách tăng / giảm"
              active={openStatGuide === 'happy'}
              onClick={() => toggleStatGuide('happy')}
            />
            <AuraHairline
              icon={<Zap className="w-3.5 h-3.5 text-sky-300" />}
              pct={vm.energyPct}
              fillClass="bg-sky-300"
              title="Năng lượng — Chạm để xem cách tăng / giảm"
              active={openStatGuide === 'energy'}
              onClick={() => toggleStatGuide('energy')}
            />
            <AuraHairline
              icon={<Award className="w-3.5 h-3.5 text-violet-300" />}
              pct={state.rep}
              fillClass="bg-violet-300"
              title="Uy tín — Chạm để xem cách tăng / giảm"
              active={openStatGuide === 'rep'}
              onClick={() => toggleStatGuide('rep')}
            />
          </div>

          {/* HIDDEN APPLE-GLASS STAT GUIDE POPOVER (ONLY APPEARS WHEN TAPPING ONE OF THE 4 BARS) */}
          {activeGuide && (
            <div
              key={activeGuide.key}
              className="anim-bubble absolute top-full left-0 mt-2 w-[min(336px,calc(100vw-28px))] rounded-[24px] bg-[#10131c]/94 backdrop-blur-2xl border border-white/14 shadow-[0_24px_70px_rgba(0,0,0,0.85)] p-4 space-y-3 z-50"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold text-white">{activeGuide.title}</span>
                    <span className="text-xs font-bold text-amber-200 tabular-nums">
                      {activeGuide.valueLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-400 mt-0.5">{activeGuide.statusLabel}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenStatGuide(null)}
                  aria-label="Đóng hướng dẫn"
                  className="game-btn w-7 h-7 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-stone-300 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2.5 text-[11.5px] leading-relaxed">
                <div className="rounded-2xl bg-emerald-400/[0.07] border border-emerald-300/18 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Cách để được cộng</span>
                  </div>
                  <ul className="space-y-1 text-stone-200">
                    {activeGuide.plusItems.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="text-emerald-300/80 mt-0.5">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-rose-400/[0.07] border border-rose-300/18 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-300">
                    <Minus className="w-3.5 h-3.5" />
                    <span>Điều làm trừ đi</span>
                  </div>
                  <ul className="space-y-1 text-stone-200">
                    {activeGuide.minusItems.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="text-rose-300/80 mt-0.5">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-0.5 flex items-center justify-between gap-2 border-t border-white/8">
                <span className="text-[10.5px] text-stone-400 truncate flex-1">
                  {activeGuide.liveNote}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const { actionDrawer, actionRelFocus, actionLifestyleFocus } = activeGuide;
                    setOpenStatGuide(null);
                    onOpenDrawer(actionDrawer, actionRelFocus, actionLifestyleFocus);
                  }}
                  className="game-btn px-3 py-1.5 rounded-full bg-[#f5efe2] hover:bg-white text-stone-950 text-[11px] font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer"
                >
                  <span>{activeGuide.actionLabel}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Bố Mẹ · Career · Friends · Camera · Sound */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenDrawer('relationships', 'parents')}
            title={`Bố Mẹ: ${vm.parents.statusLine}`}
            className={`game-btn flex items-center gap-1.5 p-1 sm:pr-3 rounded-full bg-black/42 hover:bg-black/60 backdrop-blur-2xl border cursor-pointer ${
              vm.parents.needsCare ? 'border-rose-400/65' : 'border-white/14'
            }`}
          >
            <img
              src={ASSETS.charParents}
              alt="Bố Mẹ"
              referrerPolicy="no-referrer"
              className={`w-7 h-7 rounded-full object-cover border border-white/20 ${
                !vm.parents.alive ? 'grayscale opacity-60' : ''
              }`}
            />
            <div className="text-left hidden sm:block">
              <div className="text-[11px] font-semibold text-white leading-none">Bố Mẹ</div>
              <div className="text-[9.5px] text-amber-200/85 mt-0.5 leading-none">
                {vm.parents.statusLine}
              </div>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-black/38 backdrop-blur-2xl border border-white/12">
            <button
              type="button"
              onClick={() => onOpenDrawer('career')}
              className="game-btn flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/[0.08] cursor-pointer"
              title={`Sự nghiệp: ${vm.careerTitle}`}
            >
              <Briefcase className="w-3.5 h-3.5 text-amber-200/90 shrink-0" />
              <span className="text-[11px] font-medium text-stone-100 max-w-[130px] truncate">
                {vm.careerTitle}
              </span>
            </button>
            <div className="w-px h-4 bg-white/12" />
            <button
              type="button"
              onClick={() => onOpenDrawer('relationships', 'friends')}
              className="game-btn flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/[0.08] cursor-pointer"
              title={`Bạn bè: ${vm.friends.vibeLine}`}
            >
              <Users className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span className="text-[11px] font-medium text-stone-100">Bạn bè</span>
            </button>
          </div>

          <button
            type="button"
            onClick={cycleScene}
            title={`Đổi góc cảnh (${vm.sceneCaption})`}
            className="game-btn w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/42 hover:bg-black/60 backdrop-blur-xl border border-white/14 flex items-center justify-center text-amber-200 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            title={musicOn ? 'Tắt nhạc nền Lo-Fi' : 'Bật nhạc nền Lo-Fi'}
            aria-label={musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className={`game-btn w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-xl border flex items-center justify-center cursor-pointer transition-colors ${
              musicOn
                ? 'bg-amber-300/18 hover:bg-amber-300/28 border-amber-200/40 text-amber-200'
                : 'bg-black/42 hover:bg-black/60 border-white/14 text-stone-400'
            }`}
          >
            <Music className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundOn ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
            aria-label={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="game-btn w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/42 hover:bg-black/60 backdrop-blur-xl border border-white/14 flex items-center justify-center text-stone-100 cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-stone-400" />
            )}
          </button>
        </div>
      </div>

      {/* 6. RIGHT-EDGE MINIMAL INTERACTION & CUSTOMIZATION DOCK */}
      <div
        className={`absolute right-2.5 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end gap-1.5 sm:gap-2 transition-opacity duration-300 ${
          panelOpen ? 'lg:opacity-0 lg:pointer-events-none pointer-events-auto' : 'pointer-events-auto opacity-100'
        }`}
      >
        {hasPartner && vm.partner.profile ? (
          <>
            <StageSideAction
              icon={<Flame className="w-4 h-4 text-rose-200" />}
              label="Đêm 18+"
              tone="rose"
              onClick={onOpenIntimatePartner}
            />
            <StageSideAction
              icon={
                <img
                  src={ASSETS[vm.partner.profile.avatarKey]}
                  alt={vm.partner.profile.name}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover border border-rose-200/60"
                />
              }
              label="Tình cảm"
              tone="neutral"
              onClick={() => onOpenDrawer('relationships', 'partner')}
            />
          </>
        ) : (
          <StageSideAction
            icon={<Heart className="w-4 h-4 text-rose-300" />}
            label="Người yêu"
            tone="rose"
            onClick={() => onOpenDrawer('relationships', 'partner')}
          />
        )}

        <StageSideAction
          icon={<PawPrint className="w-4 h-4 text-emerald-300" />}
          label={vm.pet.owned ? vm.pet.shortName : 'Thú cưng'}
          tone={vm.pet.owned ? 'emerald' : 'neutral'}
          onClick={() => (vm.pet.owned ? onInteractPet() : onOpenDrawer('relationships', 'pet'))}
        />

        <StageSideAction
          icon={<Shirt className="w-4 h-4 text-amber-200" />}
          label="Đổi đồ"
          tone="neutral"
          onClick={() => onOpenDrawer('lifestyle', undefined, 'outfit')}
        />

        <StageSideAction
          icon={<Home className="w-4 h-4 text-amber-200" />}
          label="Đổi nhà"
          tone="neutral"
          onClick={() => onOpenDrawer('lifestyle', undefined, 'house')}
        />

        <StageSideAction
          icon={<Car className="w-4 h-4 text-sky-300" />}
          label="Đổi xe"
          tone="neutral"
          onClick={() => onOpenDrawer('lifestyle', undefined, 'car')}
        />

        <StageSideAction
          icon={<Compass className="w-4 h-4 text-amber-200" />}
          label={weekendLeft > 0 ? `Giải trí (${weekendLeft})` : 'Giải trí'}
          tone={weekendLeft > 0 ? 'amber' : 'neutral'}
          onClick={() => onOpenDrawer('weekend')}
        />
      </div>

      {/* 7. SUBTLE POETIC VOICE + DAILY RHYTHM ABOVE BOTTOM CAPSULE */}
      <div
        className={`absolute bottom-[74px] sm:bottom-[86px] inset-x-0 z-30 flex flex-col items-center px-4 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          panelOpen ? 'lg:-translate-x-[19vw]' : 'translate-x-0'
        }`}
      >
        <div className="max-w-lg text-center space-y-0.5 pointer-events-auto">
          <p className="text-xs sm:text-sm font-medium text-[#faf7f0] drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] leading-snug line-clamp-2">
            “{speech}”
          </p>
          <button
            type="button"
            onClick={() => onOpenDrawer('routine')}
            className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-[11px] text-stone-300/90 hover:text-amber-200 transition-colors cursor-pointer max-w-full drop-shadow"
          >
            <Sparkles className="w-3 h-3 text-amber-200/90 shrink-0" />
            <span className="truncate">
              {vm.activeHabits.length > 0
                ? vm.activeHabits.join(' · ')
                : 'Đang nghỉ ngơi thư thả'}
            </span>
          </button>
        </div>
      </div>

      {/* 8. BOTTOM MINIMAL FLOATING CAPSULE WITH SLOW AUTO-TIME FLOW */}
      <div
        className={`absolute bottom-3 sm:bottom-4 inset-x-0 z-30 flex justify-center px-3 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          panelOpen ? 'lg:-translate-x-[19vw]' : 'translate-x-0'
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 p-1.5 sm:p-2 rounded-full bg-[#10131c]/82 backdrop-blur-2xl border border-white/14 shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
          <button
            type="button"
            onClick={() => onOpenDrawer('routine')}
            title="Nhịp sống 24 giờ tự động"
            className="game-btn h-10 sm:h-11 px-3.5 sm:px-4 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-stone-100 text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-4 h-4 text-amber-200" />
            <span className="hidden sm:inline">Lịch ngày</span>
          </button>

          <div className="relative flex items-center rounded-full bg-[#f5efe2] text-stone-950 overflow-hidden shadow-[0_8px_28px_rgba(245,239,226,0.22)]">
            <button
              type="button"
              onClick={onAdvanceMonth}
              disabled={state.gameOver}
              className="game-btn relative z-10 h-10 sm:h-11 pl-5 pr-4 rounded-l-full hover:bg-white/60 disabled:opacity-50 font-bold text-xs sm:text-sm tracking-tight cursor-pointer flex items-center gap-2 whitespace-nowrap"
            >
              <span>{isFlowing ? 'Đang trôi' : 'Qua tháng'}</span>
            </button>
            <div className="relative z-10 w-px h-5 bg-stone-950/15" />
            <button
              type="button"
              onClick={onToggleAutoPlay}
              title={autoPlay ? 'Tạm dừng dòng thời gian' : 'Tiếp tục tự chạy chậm'}
              className={`game-btn relative z-10 h-10 sm:h-11 w-10 sm:w-11 rounded-r-full flex items-center justify-center cursor-pointer transition-colors ${
                autoPlay ? 'bg-amber-300/80 text-stone-950' : 'hover:bg-white/60 text-stone-800'
              }`}
            >
              {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>

            {isFlowing && (
              <div
                key={monthTickKey}
                className="absolute bottom-0 left-0 h-[3px] bg-amber-600/75 pointer-events-none"
                style={{
                  animation: `monthProgress ${autoIntervalMs}ms linear forwards`,
                }}
              />
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDrawer('phone')}
            title={
              unreadInboxCount > 0
                ? `Có ${unreadInboxCount} tin nhắn mới trong điện thoại`
                : 'Mở Điện thoại (Tin nhắn, Tài chính, Công việc, Đời sống...)'
            }
            className="game-btn relative h-10 sm:h-11 px-3.5 sm:px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/10 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="w-4 h-4 text-amber-200" />
            <span className="hidden sm:inline">Điện thoại</span>
            {unreadInboxCount > 0 ? (
              <span
                className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#10131c] tabular-nums shadow-md"
                title={`${unreadInboxCount} tin nhắn chưa đọc`}
              >
                {unreadInboxCount}
              </span>
            ) : vm.needsFinanceAttention ? (
              <span
                className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-amber-400"
                title={`Sổ Tài Chính: ${vm.financeLabel}`}
              />
            ) : null}
          </button>
        </div>
      </div>
    </div>
  );
}

function StageSideAction({
  icon,
  label,
  tone,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  tone: 'neutral' | 'rose' | 'emerald' | 'amber';
  onClick: () => void;
}) {
  const toneClass =
    tone === 'rose'
      ? 'bg-rose-500/28 hover:bg-rose-500/42 border-rose-300/45 text-rose-50'
      : tone === 'emerald'
        ? 'bg-emerald-500/24 hover:bg-emerald-500/38 border-emerald-300/40 text-emerald-50'
        : tone === 'amber'
          ? 'bg-amber-400/22 hover:bg-amber-400/34 border-amber-200/45 text-amber-50'
          : 'bg-black/44 hover:bg-black/62 border-white/16 text-stone-100';

  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={`game-btn h-10 px-2.5 sm:px-3.5 rounded-full backdrop-blur-2xl border shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex items-center gap-2 cursor-pointer whitespace-nowrap ${toneClass}`}
    >
      <span className="shrink-0 flex items-center justify-center">{icon}</span>
      <span className="hidden sm:inline text-xs font-semibold">{label}</span>
    </button>
  );
}

function AuraHairline({
  icon,
  pct,
  fillClass,
  title,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  pct: number;
  fillClass: string;
  title: string;
  active: boolean;
  onClick: () => void;
}) {
  const clamped = Math.min(100, Math.max(4, pct));
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-expanded={active}
      className={`game-btn flex items-center gap-1.5 py-1.5 px-1.5 -mx-1 rounded-full transition-colors cursor-pointer ${
        active ? 'bg-white/16 ring-1 ring-white/25' : 'hover:bg-white/10'
      }`}
    >
      {icon}
      <div className="w-8 sm:w-12 h-[3.5px] rounded-full bg-white/20 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </button>
  );
}
