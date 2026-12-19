import {
  BookOpen,
  Compass,
  Fish,
  Music,
  Play,
  Sparkles,
  Wine,
} from 'lucide-react';
import { ASSETS } from '../data/catalogs';
import type { GameState, LogTone, SkillKey, WeekendOption } from '../types/game';
import type { SoundType } from '../utils/audio';
import { formatMoney } from '../utils/engine';
import type { VisualActivityId } from './ActivitySceneModal';
import { GameModalShell } from './GameModalShell';

export const MONTHLY_PLAY_LIMIT = 3;

export interface LeisureOutcomePayload {
  cost: number;
  energyCost: number;
  cashDelta?: number;
  happyDelta?: number;
  healthDelta?: number;
  energyGain?: number;
  repDelta?: number;
  friendBondDelta?: number;
  networkDelta?: number;
  partnerBondDelta?: number;
  parentBondDelta?: number;
  parentHealthDelta?: number;
  petBondDelta?: number;
  skillKey?: SkillKey;
  skillGain?: number;
  skillDeltas?: Partial<Record<SkillKey, number>>;
  logCategory: string;
  logText: string;
  logTone?: LogTone;
  headline: string;
  story: string;
  fxText: string;
  fxColor: string;
  sound: SoundType;
}

interface WeekendModalProps {
  state: GameState;
  onClose: () => void;
  onRunOption?: (opt: WeekendOption) => { headline: string; story: string } | null;
  onOpenActivity: (activityId: VisualActivityId) => void;
}

interface DestinationItem {
  id: VisualActivityId;
  title: string;
  modeTag: string;
  cost: number;
  energyCost: number;
  preview: string;
  subtitle: string;
  icon: React.ReactNode;
}

const DESTINATIONS: DestinationItem[] = [
  {
    id: 'fishing',
    title: 'Hồ câu hoàng hôn',
    modeTag: 'Kéo cần 2D · Săn cá chép vàng',
    cost: 0.5,
    energyCost: 6,
    preview: ASSETS.sceneFishing,
    subtitle: 'Quăng cần trực tiếp trên mặt hồ & ghìm dây bắt cá thưởng',
    icon: <Fish className="w-4 h-4" />,
  },
  {
    id: 'billiards',
    title: 'Bi-a VIP Lounge',
    modeTag: 'Bàn bi-a vật lý 2D · Kéo cơ ngắm',
    cost: 2.5,
    energyCost: 8,
    preview: ASSETS.sceneBilliards,
    subtitle: 'Kéo cơ ngắm góc va chạm đưa bi vào lỗ thắng thưởng bàn',
    icon: <Compass className="w-4 h-4" />,
  },
  {
    id: 'golf',
    title: 'Sân Golf Doanh nhân',
    modeTag: 'Swing 2D tính gió · Gặp đối tác',
    cost: 8,
    energyCost: 12,
    preview: ASSETS.sceneGolf,
    subtitle: 'Canh lực đánh vượt gió lên green chốt thương vụ VIP',
    icon: <Sparkles className="w-4 h-4" />,
  },
  {
    id: 'chess',
    title: 'Kỳ đài Cờ Tướng',
    modeTag: 'Bàn cờ tương tác · Chiếu bí',
    cost: 0.4,
    energyCost: 6,
    preview: ASSETS.sceneChess,
    subtitle: 'Đi quân trực tiếp trên bàn gỗ hóa giải tàn cuộc tăng tư duy',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'bar',
    title: 'Rooftop Mixology Bar',
    modeTag: 'Pha chế Cocktail · Lắc Shaker',
    cost: 4.5,
    energyCost: 10,
    preview: ASSETS.sceneBar,
    subtitle: 'Phối hương & lắc bình cocktail tỏa sáng giữa tầng thượng',
    icon: <Wine className="w-4 h-4" />,
  },
  {
    id: 'jazz',
    title: 'Phòng trà Đĩa than Jazz',
    modeTag: 'Hạ kim đĩa than · Hồi năng lượng',
    cost: 2,
    energyCost: 0,
    preview: ASSETS.sceneRomanticSuite,
    subtitle: 'Chọn đĩa vinyl yêu thích thả lỏng đầu óc hồi +18 Năng lượng',
    icon: <Music className="w-4 h-4" />,
  },
];

export function WeekendModal({
  state,
  onClose,
  onOpenActivity,
}: WeekendModalProps) {
  const usedThisMonth =
    state.weekendActionsMonth === state.totalMonths ? state.weekendActionsUsed : 0;
  const playsLeft = Math.max(0, MONTHLY_PLAY_LIMIT - usedThisMonth);

  return (
    <GameModalShell
      title="Giải trí & Trải nghiệm"
      subtitle={`Còn ${playsLeft}/${MONTHLY_PLAY_LIMIT} lượt giải trí tháng này · Tiền mặt ${formatMoney(state.cash)} · Năng lượng ${Math.round(state.energy)}`}
      onClose={onClose}
      wide
    >
      {playsLeft <= 0 && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/25 text-xs text-amber-100">
          Bạn đã tận hưởng đủ {MONTHLY_PLAY_LIMIT} trải nghiệm trong tháng này. Lượt mới sẽ tự làm mới vào tháng sau.
        </div>
      )}

      {/* Apple TV+ Style Cinema Gallery Grid (Zero Pill Clutter) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {DESTINATIONS.map((item) => {
          const canAfford = state.cash >= item.cost;
          const enoughEnergy = state.energy >= item.energyCost;
          const disabled = playsLeft <= 0 || !canAfford || !enoughEnergy;
          const reason =
            playsLeft <= 0
              ? 'Hết lượt tháng này'
              : !canAfford
                ? `Cần ${formatMoney(item.cost)}`
                : !enoughEnergy
                  ? `Cần ${item.energyCost} Năng lượng`
                  : null;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onOpenActivity(item.id)}
              className="game-btn group relative aspect-[16/11] rounded-2xl overflow-hidden border border-white/12 hover:border-amber-200/55 text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex flex-col justify-between p-4"
            >
              <img
                src={item.preview}
                alt={item.title}
                referrerPolicy="no-referrer"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090b10] via-[#090b10]/50 to-black/25" />

              {/* Top Clean Metadata Row */}
              <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-white/90 drop-shadow">
                  {item.icon}
                  <span className="tabular-nums text-amber-200">
                    {formatMoney(item.cost)}
                    {item.energyCost > 0 ? ` · -${item.energyCost} NL` : ' · +18 NL'}
                  </span>
                </span>
                <span className="w-8 h-8 rounded-full bg-[#f5efe2]/90 group-hover:bg-white text-stone-950 flex items-center justify-center transition-transform group-hover:scale-105">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              </div>

              {/* Bottom Clean Editorial Title & Mode Subtitle */}
              <div className="relative z-10 space-y-1">
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-amber-200/90 truncate">
                  {reason || item.modeTag}
                </p>
                <h4 className="font-serif text-base font-bold text-white leading-tight drop-shadow">
                  {item.title}
                </h4>
                <p className="text-[11px] text-stone-200/85 line-clamp-2 leading-snug">
                  {item.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </GameModalShell>
  );
}
