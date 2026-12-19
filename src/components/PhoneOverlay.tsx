import { useEffect } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  Home,
  MessageCircle,
  Pause,
  Play,
  Settings,
  Trophy,
  Wallet,
  Wifi,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/catalogs';
import { MILESTONES } from '../data/milestones';
import type { ActiveDrawer, GameState, PhoneInboxItem } from '../types/game';
import {
  calcMonthlySummary,
  getHouse,
  getJob,
  getLifeChapter,
  getQualitativeFinancePulse,
  getRoutineBudget,
} from '../utils/engine';
import { MONTHLY_PLAY_LIMIT } from './WeekendModal';

interface PhoneOverlayProps {
  state: GameState;
  inbox: PhoneInboxItem[];
  autoPlay: boolean;
  isFlowing: boolean;
  monthTickKey: number;
  autoIntervalMs: number;
  onToggleAutoPlay: () => void;
  onClose: () => void;
  onLaunchApp: (app: ActiveDrawer) => void;
  onOpenMessage: (itemId: string) => void;
}

interface PhoneAppTile {
  id: ActiveDrawer;
  label: string;
  icon: React.ReactNode;
  accentGlow: string;
  alertDot?: boolean;
  badgeCount?: number;
}

export function PhoneOverlay({
  state,
  inbox,
  autoPlay,
  isFlowing,
  monthTickKey,
  autoIntervalMs,
  onToggleAutoPlay,
  onClose,
  onLaunchApp,
  onOpenMessage,
}: PhoneOverlayProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const house = getHouse(state);
  const job = getJob(state);
  const financePulse = getQualitativeFinancePulse(state);
  const summary = calcMonthlySummary(state);
  const freedomPct =
    summary.totalExpense > 0
      ? Math.min(100, Math.round((summary.passive / summary.totalExpense) * 100))
      : 0;
  const unlockedCount = (state.unlockedMilestones || []).length;
  const weekendLeft = Math.max(
    0,
    MONTHLY_PLAY_LIMIT -
      (state.weekendActionsMonth === state.totalMonths ? state.weekendActionsUsed : 0),
  );
  const budget = getRoutineBudget(state);
  const r = state.routine;

  // Segmented 24h visual breakdown
  const workPct = Math.round(((budget.workHours + r.hustleHours) / 24) * 100);
  const gymPct = Math.round((r.gymHours / 24) * 100);
  const studyPct = Math.round((r.studyHours / 24) * 100);
  const lovePct = Math.round(((r.socialHours + r.familyHours) / 24) * 100);

  const routineSummary = [
    budget.workHours > 0 ? `${budget.workHours}g Làm` : null,
    r.gymHours > 0 ? `${r.gymHours}g Gym` : null,
    r.studyHours > 0 ? `${r.studyHours}g Học` : null,
    r.socialHours > 0 ? `${r.socialHours}g Cà phê` : null,
    r.familyHours > 0 ? `${r.familyHours}g Gia đình` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  // 6 Main Home Screen Apps (iOS 18 Dark-Glass Titanium Palette)
  const mainApps: PhoneAppTile[] = [
    {
      id: 'career',
      label: 'Sự Nghiệp',
      icon: <Briefcase className="w-[22px] h-[22px] text-amber-200" />,
      accentGlow: 'from-amber-400/18 to-amber-500/5 border-amber-200/20',
    },
    {
      id: 'lifestyle',
      label: 'Đời Sống',
      icon: <Home className="w-[22px] h-[22px] text-emerald-300" />,
      accentGlow: 'from-emerald-400/18 to-emerald-500/5 border-emerald-200/20',
    },
    {
      id: 'weekend',
      label: 'Giải Trí',
      icon: <Compass className="w-[22px] h-[22px] text-rose-300" />,
      accentGlow: 'from-rose-400/20 to-amber-400/8 border-rose-200/22',
      alertDot: weekendLeft > 0,
    },
    {
      id: 'milestones',
      label: 'Cột Mốc',
      icon: <Trophy className="w-[22px] h-[22px] text-[#f3d48c]" />,
      accentGlow: 'from-[#f3d48c]/20 to-amber-500/5 border-[#f3d48c]/25',
    },
    {
      id: 'journal',
      label: 'Nhật Ký',
      icon: <BookOpen className="w-[22px] h-[22px] text-sky-300" />,
      accentGlow: 'from-sky-400/18 to-indigo-500/5 border-sky-200/20',
    },
    {
      id: 'routine',
      label: 'Lịch 24h',
      icon: <Clock className="w-[22px] h-[22px] text-violet-300" />,
      accentGlow: 'from-violet-400/18 to-indigo-500/5 border-violet-200/20',
    },
  ];

  // 4 Iconic Pinned Bottom Dock Apps
  const dockApps: PhoneAppTile[] = [
    {
      id: 'messages',
      label: 'Tin Nhắn',
      icon: <MessageCircle className="w-[22px] h-[22px] text-emerald-300" />,
      accentGlow: 'from-emerald-400/22 to-teal-500/8 border-emerald-300/25',
      badgeCount: inbox.length,
    },
    {
      id: 'finance',
      label: 'Tài Chính',
      icon: <Wallet className="w-[22px] h-[22px] text-[#f3d48c]" />,
      accentGlow: 'from-[#f3d48c]/24 to-amber-500/8 border-[#f3d48c]/28',
      alertDot: financePulse.tone === 'rose' || financePulse.tone === 'amber',
    },
    {
      id: 'relationships',
      label: 'Danh Bạ',
      icon: <Heart className="w-[22px] h-[22px] text-rose-300" />,
      accentGlow: 'from-rose-400/24 to-pink-500/8 border-rose-300/28',
    },
    {
      id: 'settings',
      label: 'Cài Đặt',
      icon: <Settings className="w-[22px] h-[22px] text-stone-200" />,
      accentGlow: 'from-white/14 to-white/[0.04] border-white/18',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/72 backdrop-blur-lg"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Floating Wrapper with External Minimal Close Button */}
      <div className="anim-modal relative w-full max-w-[356px] max-h-[92dvh] flex flex-col">
        {/* Realistic Brushed Desert-Titanium Side Hardware Buttons */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-[102px] w-[3px] h-7 rounded-l-full bg-gradient-to-b from-[#7a736a] via-[#4a453f] to-[#686159]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-[148px] w-[3px] h-12 rounded-l-full bg-gradient-to-b from-[#7a736a] via-[#4a453f] to-[#686159]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-[208px] w-[3px] h-12 rounded-l-full bg-gradient-to-b from-[#7a736a] via-[#4a453f] to-[#686159]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-[3px] top-[168px] w-[3px] h-16 rounded-r-full bg-gradient-to-b from-[#7a736a] via-[#4a453f] to-[#686159]"
        />

        {/* Subtle Floating Close Button Outside Screen Top-Right */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cất điện thoại"
          className="game-btn absolute -top-2.5 -right-2.5 z-30 w-8 h-8 rounded-full bg-[#181b24]/95 hover:bg-[#242836] border border-white/20 shadow-[0_10px_28px_rgba(0,0,0,0.7)] flex items-center justify-center text-stone-200 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* iPhone 16 Pro Desert Titanium Outer Frame */}
        <div className="relative rounded-[50px] p-[7px] bg-gradient-to-br from-[#6e675e] via-[#2b2826] to-[#524c45] shadow-[0_38px_100px_rgba(0,0,0,0.92),inset_0_1px_1px_rgba(255,255,255,0.35)]">
          {/* Deep Obsidian Inner Screen Bezel */}
          <div className="relative rounded-[44px] p-[3px] bg-[#040507] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
            {/* OLED Display Canvas */}
            <div className="relative rounded-[41px] max-h-[calc(92dvh-20px)] overflow-y-auto thin-scroll bg-[#090b11] flex flex-col">
              {/* Soft Depth-Blurred Living Home Wallpaper */}
              <img
                src={ASSETS[house.bg]}
                alt="Hình nền điện thoại"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-36 scale-110 blur-xl pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#07090f]/74 via-[#0b0f18]/72 to-[#06080d]/94 pointer-events-none" />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-44 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse 85% 65% at 50% 0%, rgba(243,212,140,0.12) 0%, transparent 72%)',
                }}
              />

              {/* iOS Status Bar + Real Interactive Dynamic Island */}
              <div className="relative z-10 px-6 pt-3 pb-1.5 flex items-center justify-between text-[11px] font-semibold text-stone-100">
                <span className="tabular-nums tracking-tight text-white/95">
                  T{state.month} · {state.age}t
                </span>

                {/* Dynamic Island with Live Time Flow */}
                <button
                  type="button"
                  onClick={onToggleAutoPlay}
                  title={
                    autoPlay
                      ? 'Thời gian đang tự chạy — Chạm để tạm dừng'
                      : 'Đã tạm dừng — Chạm để chạy tiếp'
                  }
                  className="relative overflow-hidden h-[26px] min-w-[112px] px-3 rounded-full bg-black border border-white/[0.09] shadow-[0_4px_16px_rgba(0,0,0,0.85)] flex items-center justify-center gap-1.5 text-[10px] font-medium text-amber-200/95 hover:border-amber-200/35 transition-colors cursor-pointer"
                >
                  {autoPlay ? (
                    <Pause className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                  ) : (
                    <Play className="w-2.5 h-2.5 text-stone-300 ml-0.5 shrink-0" />
                  )}
                  <span className="tracking-tight">
                    {isFlowing ? 'Đang trôi' : 'Tạm dừng'}
                  </span>
                  {isFlowing && (
                    <span
                      key={monthTickKey}
                      className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-amber-300/60 via-amber-200 to-rose-300/90 pointer-events-none"
                      style={{
                        animation: `monthProgress ${autoIntervalMs}ms linear forwards`,
                      }}
                    />
                  )}
                </button>

                {/* Minimal iOS Signal + Wifi + Battery */}
                <div className="flex items-center gap-1.5 text-white/90">
                  <Wifi className="w-3.5 h-3.5" />
                  <div className="w-[21px] h-[10px] rounded-[3px] border border-white/55 p-[1.5px] flex items-center">
                    <div className="h-full w-4/5 rounded-[1.5px] bg-emerald-300" />
                  </div>
                </div>
              </div>

              {/* Editorial iOS Lock/Home Identity Block */}
              <div className="relative z-10 px-6 pt-3 pb-3.5 text-center">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-amber-200/80">
                  {getLifeChapter(state)}
                </div>
                <div className="font-display text-[26px] leading-tight font-semibold text-[#faf7f0] tracking-tight mt-0.5 truncate">
                  {state.name}
                </div>
                <div className="text-[11.5px] text-stone-300/90 mt-0.5 truncate">
                  {state.company ? state.company.name : job.title}
                </div>
                <div className="text-[10.5px] text-stone-400 mt-1.5 tabular-nums">
                  Cột mốc {unlockedCount}/{MILESTONES.length} · Tự do tài chính{' '}
                  <span className="text-amber-200/95 font-semibold">{freedomPct}%</span>
                </div>
              </div>

              {/* Frosted iOS Notification Banner (only when unread inbox exists) */}
              {inbox.length > 0 && (
                <div className="relative z-10 px-4 mb-3">
                  <button
                    type="button"
                    onClick={() => onOpenMessage(inbox[0].id)}
                    className="game-btn w-full text-left rounded-[22px] bg-white/[0.09] hover:bg-white/[0.14] backdrop-blur-2xl border border-white/[0.14] px-3.5 py-2.5 flex items-center gap-3 cursor-pointer shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
                  >
                    <img
                      src={inbox[0].avatar}
                      alt={inbox[0].sender}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover object-top border border-white/20 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-white truncate">{inbox[0].sender}</span>
                        <span className="text-amber-200/90 font-medium shrink-0 tabular-nums text-[10px]">
                          {inbox.length > 1 ? `+${inbox.length - 1} tin` : inbox[0].receivedLabel}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-stone-300 truncate mt-0.5">
                        {inbox[0].preview}
                      </p>
                    </div>
                  </button>
                </div>
              )}

              {/* Slim iOS Segmented 24h Rhythm Glass Widget */}
              <div className="relative z-10 px-4 mb-4">
                <button
                  type="button"
                  onClick={() => onLaunchApp('routine')}
                  className="game-btn w-full text-left rounded-[22px] bg-white/[0.06] hover:bg-white/[0.1] backdrop-blur-2xl border border-white/[0.1] px-3.5 py-3 space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-semibold uppercase tracking-[0.12em] text-stone-300">
                      Nhịp 24 giờ
                    </span>
                    <span className="text-amber-200/90 font-medium inline-flex items-center gap-0.5">
                      <span>Điều chỉnh</span>
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>

                  {/* Proportional 24h Visual Bar */}
                  <div className="h-[5px] w-full rounded-full bg-white/[0.08] overflow-hidden flex gap-[2px]">
                    {workPct > 0 && (
                      <div
                        className="h-full rounded-full bg-amber-300/85"
                        style={{ width: `${workPct}%` }}
                      />
                    )}
                    {gymPct > 0 && (
                      <div
                        className="h-full rounded-full bg-emerald-300/85"
                        style={{ width: `${gymPct}%` }}
                      />
                    )}
                    {studyPct > 0 && (
                      <div
                        className="h-full rounded-full bg-sky-300/85"
                        style={{ width: `${studyPct}%` }}
                      />
                    )}
                    {lovePct > 0 && (
                      <div
                        className="h-full rounded-full bg-rose-300/85"
                        style={{ width: `${lovePct}%` }}
                      />
                    )}
                  </div>

                  <div className="text-[11px] text-stone-200/90 truncate">
                    {routineSummary || 'Thư thả nghỉ ngơi trọn ngày'}
                  </div>
                </button>
              </div>

              {/* 3x2 Dark-Glass Titanium Home Screen App Grid */}
              <div className="relative z-10 px-5 grid grid-cols-3 gap-x-4 gap-y-4 flex-1 content-start">
                {mainApps.map((app) => (
                  <PhoneIconButton key={app.id} app={app} onLaunch={onLaunchApp} />
                ))}
              </div>

              {/* Iconic Frosted Glass iOS Bottom Dock (4 Pinned Core Apps) */}
              <div className="relative z-10 px-3.5 pt-5 pb-2">
                <div className="rounded-[28px] bg-white/[0.08] backdrop-blur-2xl border border-white/[0.12] px-3 py-2.5 grid grid-cols-4 gap-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                  {dockApps.map((app) => (
                    <PhoneIconButton key={app.id} app={app} compact onLaunch={onLaunchApp} />
                  ))}
                </div>
              </div>

              {/* iOS Home Indicator */}
              <div className="relative z-10 pt-2 pb-2.5 flex justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cất điện thoại"
                  className="w-28 h-[4px] rounded-full bg-white/40 hover:bg-white/70 transition-colors cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PhoneIconButton({
  app,
  compact = false,
  onLaunch,
}: {
  app: PhoneAppTile;
  compact?: boolean;
  onLaunch: (app: ActiveDrawer) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onLaunch(app.id)}
      className="game-btn group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
    >
      <div className="relative">
        <div
          className={`${
            compact ? 'w-[50px] h-[50px] rounded-[15px]' : 'w-[56px] h-[56px] rounded-[17px]'
          } bg-gradient-to-b ${app.accentGlow} backdrop-blur-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_22px_rgba(0,0,0,0.5)] flex items-center justify-center group-hover:scale-105 group-hover:brightness-115 transition-all duration-150`}
        >
          {app.icon}
        </div>
        {app.badgeCount && app.badgeCount > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#090b11] tabular-nums shadow-md">
            {app.badgeCount}
          </span>
        ) : app.alertDot ? (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-400 border-2 border-[#090b11]" />
        ) : null}
      </div>
      <span className="text-[10.5px] font-medium text-stone-200/95 tracking-tight whitespace-nowrap">
        {app.label}
      </span>
    </button>
  );
}
