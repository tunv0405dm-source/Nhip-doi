import {
  BookOpen,
  Briefcase,
  Coffee,
  Dumbbell,
  Heart,
  Minus,
  Moon,
  Plus,
  Sparkles,
} from 'lucide-react';
import { ASSETS, SKILL_LABELS } from '../data/catalogs';
import type { DailyRoutine, GameState, SkillKey } from '../types/game';
import { getHouse, getJob, getPartnerProfile, getRoutineBudget } from '../utils/engine';
import { HERO_OUTFIT_SPRITES, PARTNER_OUTFIT_SPRITES } from '../utils/presentation';
import { ChromaSprite } from './ChromaSprite';
import { GameModalShell } from './GameModalShell';

interface DailyRoutineModalProps {
  state: GameState;
  onClose: () => void;
  onUpdateRoutine: (next: DailyRoutine) => void;
}

type NumericRoutineKey = 'gymHours' | 'studyHours' | 'socialHours' | 'hustleHours' | 'familyHours';

export function DailyRoutineModal({
  state,
  onClose,
  onUpdateRoutine,
}: DailyRoutineModalProps) {
  const r = state.routine;
  const budget = getRoutineBudget(state);
  const job = getJob(state);
  const house = getHouse(state);
  const partnerProf = getPartnerProfile(state);
  const hasPartner = state.partner.status !== 'single' && Boolean(partnerProf);
  const rhythmMood =
    r.hustleHours >= 2
      ? 'Đang bứt tốc kiếm tiền'
      : r.familyHours >= 2 && hasPartner
        ? `Ấm êm bên ${partnerProf?.name}`
        : r.gymHours >= 1 && r.studyHours >= 1
          ? 'Cân bằng thân · tâm · trí'
          : 'Nhịp sống thư thả';

  const adjust = (key: NumericRoutineKey, delta: number, maxPerActivity: number) => {
    const current = r[key];
    const nextVal = current + delta;
    if (nextVal < 0 || nextVal > maxPerActivity) return;
    if (delta > 0 && budget.restHours <= 0) return;
    onUpdateRoutine({ ...r, [key]: nextVal });
  };

  const applyPreset = (preset: 'balanced' | 'hustle' | 'warm') => {
    const avail = budget.maxFreeHours;
    if (preset === 'balanced') {
      const gym = Math.min(1, avail);
      const study = Math.min(2, Math.max(0, avail - gym));
      const family = Math.min(2, Math.max(0, avail - gym - study));
      const social = Math.min(1, Math.max(0, avail - gym - study - family));
      onUpdateRoutine({ ...r, gymHours: gym, studyHours: study, familyHours: family, socialHours: social, hustleHours: 0 });
    } else if (preset === 'hustle') {
      const gym = Math.min(1, avail);
      const hustle = Math.min(3, Math.max(0, avail - gym));
      const study = Math.min(2, Math.max(0, avail - gym - hustle));
      const family = Math.min(1, Math.max(0, avail - gym - hustle - study));
      onUpdateRoutine({ ...r, gymHours: gym, studyHours: study, familyHours: family, socialHours: 0, hustleHours: hustle });
    } else {
      const gym = Math.min(1, avail);
      const family = Math.min(3, Math.max(0, avail - gym));
      const social = Math.min(2, Math.max(0, avail - gym - family));
      const study = Math.min(1, Math.max(0, avail - gym - family - social));
      onUpdateRoutine({ ...r, gymHours: gym, studyHours: study, familyHours: family, socialHours: social, hustleHours: 0 });
    }
  };

  const segments = [
    { label: 'Ngủ', hours: budget.sleepHours, color: 'bg-slate-500/70' },
    { label: 'Việc chính', hours: budget.workHours, color: 'bg-stone-300/80' },
    { label: 'Gym', hours: r.gymHours, color: 'bg-emerald-400' },
    { label: 'Tự học', hours: r.studyHours, color: 'bg-sky-400' },
    { label: 'Cà phê', hours: r.socialHours, color: 'bg-amber-300' },
    { label: 'Làm thêm', hours: r.hustleHours, color: 'bg-violet-400' },
    { label: 'Gia đình', hours: r.familyHours, color: 'bg-rose-400' },
    { label: 'Thư thả', hours: budget.restHours, color: 'bg-white/15' },
  ].filter((s) => s.hours > 0);

  const skillOrder: SkillKey[] = ['edu', 'eng', 'mkt', 'fin', 'mgmt'];

  return (
    <GameModalShell
      title="Nhịp sống 24 giờ"
      subtitle="Thiết lập thói quen mỗi ngày — nhân vật sẽ tự duy trì đều đặn qua từng tháng"
      onClose={onClose}
    >
      {/* Live Character & Home Scene Showcase */}
      <div className="relative h-28 rounded-2xl overflow-hidden border border-white/12">
        <img
          src={ASSETS[house.bg]}
          alt={house.name}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e1118]/92 via-[#0e1118]/65 to-[#0e1118]/25" />
        <div className="absolute inset-y-0 right-3 flex items-end pointer-events-none">
          <ChromaSprite
            src={HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull}
            alt={state.name}
            className="h-26 w-auto object-contain"
          />
          {hasPartner && (
            <ChromaSprite
              src={PARTNER_OUTFIT_SPRITES[state.partnerOutfitId] || ASSETS.spritePartnerRed}
              alt={partnerProf?.name || 'Người thương'}
              className="-ml-6 h-24 w-auto object-contain"
            />
          )}
        </div>
        <div className="relative z-10 h-full px-4 flex flex-col justify-center max-w-[65%]">
          <div className="text-[11px] font-medium text-amber-200/90">{rhythmMood}</div>
          <div className="font-display text-lg font-semibold text-white leading-tight truncate mt-0.5">
            {state.name}
            {hasPartner && partnerProf ? ` & ${partnerProf.name}` : ''}
          </div>
          <div className="text-[11.5px] text-stone-300 mt-1 tabular-nums">
            {budget.restHours}g thư thả · {state.energy}/{state.maxEnergy} Năng lượng
          </div>
        </div>
      </div>

      {/* 24-Hour Visual Timeline Bar */}
      <div className="rounded-2xl bg-white/[0.035] border border-white/10 p-4 space-y-3">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-stone-300 font-medium">Phân bổ một ngày trọn vẹn</span>
          <span className="text-amber-200/95 font-semibold tabular-nums">
            {budget.restHours} giờ thư thả còn lại
          </span>
        </div>

        <div className="h-3 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/40 p-0.5">
          {segments.map((seg) => (
            <div
              key={seg.label}
              title={`${seg.label}: ${seg.hours} giờ`}
              className={`h-full rounded-full transition-all duration-300 ${seg.color}`}
              style={{ width: `${(seg.hours / 24) * 100}%` }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-stone-400">
          <span className="inline-flex items-center gap-1.5">
            <Moon className="w-3 h-3 text-slate-400" />
            Ngủ 8g
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="w-3 h-3 text-stone-300" />
            {job.id === 'none' ? 'Chưa đi làm' : `${budget.workHours}g ${job.title}`}
          </span>
          <span className="inline-flex items-center gap-1.5 text-stone-200">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Tự do: {budget.maxFreeHours}g/ngày
          </span>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => applyPreset('balanced')}
          className="game-btn py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-stone-100 cursor-pointer"
        >
          Cân bằng
        </button>
        <button
          type="button"
          onClick={() => applyPreset('hustle')}
          className="game-btn py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-stone-100 cursor-pointer"
        >
          Bứt tốc tích lũy
        </button>
        <button
          type="button"
          onClick={() => applyPreset('warm')}
          className="game-btn py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-stone-100 cursor-pointer"
        >
          Tận hưởng &amp; Gia đình
        </button>
      </div>

      {/* Auto-Habit Steppers */}
      <div className="space-y-2.5">
        <HabitRow
          icon={<Dumbbell className="w-4 h-4 text-emerald-300" />}
          title="Tập Gym & Thể thao"
          effect="Tự động hồi Sức khỏe, Niềm vui và Năng lượng mỗi tháng"
          hours={r.gymHours}
          max={3}
          canInc={budget.restHours > 0 && r.gymHours < 3}
          onDec={() => adjust('gymHours', -1, 3)}
          onInc={() => adjust('gymHours', 1, 3)}
        />

        <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sky-400/12 flex items-center justify-center shrink-0 mt-0.5">
                <BookOpen className="w-4 h-4 text-sky-300" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white">Đọc sách &amp; Tự học</div>
                <div className="text-[11.5px] text-stone-400">
                  Mỗi tháng tự nâng kỹ năng đã chọn mà không tốn học phí
                </div>
              </div>
            </div>
            <HourStepper
              hours={r.studyHours}
              canDec={r.studyHours > 0}
              canInc={budget.restHours > 0 && r.studyHours < 4}
              onDec={() => adjust('studyHours', -1, 4)}
              onInc={() => adjust('studyHours', 1, 4)}
            />
          </div>

          {r.studyHours > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1 pl-12">
              {skillOrder.map((sk) => {
                const lvl = state.skills[sk];
                const maxed = lvl >= 100;
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => onUpdateRoutine({ ...r, studyFocus: sk })}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${
                      r.studyFocus === sk
                        ? 'bg-[#f5efe2] text-stone-950'
                        : maxed
                          ? 'bg-emerald-500/15 text-emerald-200/80 hover:bg-emerald-500/25'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] text-stone-300'
                    }`}
                  >
                    {SKILL_LABELS[sk]} · {maxed ? '100 ✓' : lvl}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <HabitRow
          icon={<Coffee className="w-4 h-4 text-amber-300" />}
          title="Cà phê & Kết nối bạn bè"
          effect="Tự tăng Niềm vui, Uy tín và độ thân thiết bạn bè"
          hours={r.socialHours}
          max={3}
          canInc={budget.restHours > 0 && r.socialHours < 3}
          onDec={() => adjust('socialHours', -1, 3)}
          onInc={() => adjust('socialHours', 1, 3)}
        />

        <HabitRow
          icon={<Heart className="w-4 h-4 text-rose-300" />}
          title="Bên Gia đình, Người thương & Thú cưng"
          effect="Cùng chi tiêu chăm sóc hàng tháng tự hồi Sức khỏe, Niềm vui & Năng lượng"
          hours={r.familyHours}
          max={3}
          canInc={budget.restHours > 0 && r.familyHours < 3}
          onDec={() => adjust('familyHours', -1, 3)}
          onInc={() => adjust('familyHours', 1, 3)}
        />

        <HabitRow
          icon={<Briefcase className="w-4 h-4 text-violet-300" />}
          title="Cày thêm buổi tối / Freelance"
          effect="Tăng thêm thu nhập, nhưng làm việc nhiều sẽ trừ Năng lượng, Niềm vui & Sức khỏe"
          hours={r.hustleHours}
          max={4}
          canInc={budget.restHours > 0 && r.hustleHours < 4}
          onDec={() => adjust('hustleHours', -1, 4)}
          onInc={() => adjust('hustleHours', 1, 4)}
        />
      </div>

      <p className="text-[11.5px] text-stone-400 text-center pt-1">
        Làm việc hàng ngày sẽ tiêu hao Năng lượng, Niềm vui và Sức khỏe — bù đắp bằng Gym, Thú cưng, Người thương, phụng dưỡng Bố Mẹ và giờ thư thả.
      </p>
    </GameModalShell>
  );
}

function HabitRow({
  icon,
  title,
  effect,
  hours,
  canInc,
  onDec,
  onInc,
}: {
  icon: React.ReactNode;
  title: string;
  effect: string;
  hours: number;
  max: number;
  canInc: boolean;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-3.5 flex items-center justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center justify-center shrink-0 mt-0.5">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white">{title}</div>
          <div className="text-[11.5px] text-stone-400 leading-snug">{effect}</div>
        </div>
      </div>
      <HourStepper hours={hours} canDec={hours > 0} canInc={canInc} onDec={onDec} onInc={onInc} />
    </div>
  );
}

function HourStepper({
  hours,
  canDec,
  canInc,
  onDec,
  onInc,
}: {
  hours: number;
  canDec: boolean;
  canInc: boolean;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        disabled={!canDec}
        onClick={onDec}
        aria-label="Giảm 1 giờ"
        className="game-btn w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.16] disabled:opacity-30 flex items-center justify-center text-white cursor-pointer disabled:cursor-not-allowed"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="w-9 text-center text-xs font-bold text-white tabular-nums">{hours}g</span>
      <button
        type="button"
        disabled={!canInc}
        onClick={onInc}
        aria-label="Tăng 1 giờ"
        className="game-btn w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.16] disabled:opacity-30 flex items-center justify-center text-white cursor-pointer disabled:cursor-not-allowed"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
