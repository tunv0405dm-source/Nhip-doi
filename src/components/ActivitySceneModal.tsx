import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Fish,
  Flame,
  Heart,
  Home,
  Music,
  PawPrint,
  Sparkles,
  Users,
  Wine,
  X,
} from 'lucide-react';
import type { GameState } from '../types/game';
import { getPartnerProfile } from '../utils/engine';
import type { LeisureOutcomePayload } from './WeekendModal';
import {
  BilliardsTableGame,
  CocktailShakerGame,
  FishingLakeGame,
  GolfFairwayGame,
  VinylJazzScene,
  XiangqiTacticalGame,
  type SceneCompletionHandler,
} from './scenes/LeisureCanvasGames';
import {
  PetParkFetchGame,
  PetSpaCanvas,
  PetTrainingStage,
} from './scenes/PetInteractiveScenes';
import {
  IntimateCinemaScene,
  RomanceCookingGame,
  RomanceDateInteractive,
  RomanceGiftUnboxScene,
} from './scenes/RomanceInteractiveScenes';
import {
  BbqGrillGame,
  PickleballRallyGame,
  WarmGatheringStage,
} from './scenes/SocialInteractiveScenes';

export type VisualActivityId =
  | 'fishing'
  | 'chess'
  | 'bar'
  | 'golf'
  | 'billiards'
  | 'jazz'
  | 'rel_partner_intimate'
  | 'rel_partner_date'
  | 'rel_partner_rooftop'
  | 'rel_partner_cook'
  | 'rel_partner_gift'
  | 'rel_partner_trip'
  | 'rel_parents_dinner'
  | 'rel_parents_health'
  | 'rel_parents_tea'
  | 'rel_parents_trip'
  | 'rel_pet_walk'
  | 'rel_pet_spa'
  | 'rel_pet_train'
  | 'rel_friends_coffee'
  | 'rel_friends_network'
  | 'rel_friends_sport'
  | 'rel_friends_bbq';

interface ActivitySceneModalProps {
  activityId: VisualActivityId;
  state: GameState;
  onClose: () => void;
  onComplete: (payload: LeisureOutcomePayload, countsTowardMonthlyPlay: boolean) => void;
}

interface CompletedSummary {
  headline: string;
  story: string;
  badges: string[];
  accent: 'emerald' | 'amber' | 'rose' | 'sky';
}

interface HeaderMeta {
  title: string;
  eyebrow: string;
  icon: React.ReactNode;
}

function getHeaderMeta(activityId: VisualActivityId, state: GameState): HeaderMeta {
  const partnerName = getPartnerProfile(state)?.name || 'Người thương';
  const petName = state.pet?.name || 'Thú cưng';
  switch (activityId) {
    case 'fishing':
      return { title: 'Câu cá hồ hoàng hôn', eyebrow: 'Giải trí · Tương tác kéo cần 2D', icon: <Fish className="w-4 h-4 text-sky-300" /> };
    case 'billiards':
      return { title: 'Bi-a VIP Lounge', eyebrow: 'Giải trí · Vật lý bàn bi-a 2D', icon: <Compass className="w-4 h-4 text-emerald-300" /> };
    case 'golf':
      return { title: 'Sân Golf Doanh nhân', eyebrow: 'Giải trí · Swing tính hướng gió', icon: <Sparkles className="w-4 h-4 text-emerald-300" /> };
    case 'chess':
      return { title: 'Kỳ đài Cờ Tướng', eyebrow: 'Giải trí · Tàn cuộc tương tác', icon: <Compass className="w-4 h-4 text-amber-300" /> };
    case 'bar':
      return { title: 'Rooftop Mixology Bar', eyebrow: 'Giải trí · Pha chế & Lắc Shaker', icon: <Wine className="w-4 h-4 text-rose-300" /> };
    case 'jazz':
      return { title: 'Phòng trà Đĩa than Jazz', eyebrow: 'Thư giãn · Hi-Fi Vinyl Turntable', icon: <Music className="w-4 h-4 text-amber-300" /> };
    case 'rel_pet_walk':
      return { title: `Dắt ${petName} dạo công viên`, eyebrow: 'Thú cưng · Ném bóng bắt mồi 60fps', icon: <PawPrint className="w-4 h-4 text-emerald-300" /> };
    case 'rel_pet_spa':
      return { title: `Spa & Chụp ảnh cho ${petName}`, eyebrow: 'Thú cưng · Tắm bọt & Studio', icon: <PawPrint className="w-4 h-4 text-sky-300" /> };
    case 'rel_pet_train':
      return { title: `Huấn luyện ${petName}`, eyebrow: 'Thú cưng · Biểu diễn động tác', icon: <PawPrint className="w-4 h-4 text-amber-300" /> };
    case 'rel_partner_intimate':
      return { title: `Đêm riêng tư bên ${partnerName}`, eyebrow: 'Lãng mạn 18+ · Tương tác đa cảnh', icon: <Flame className="w-4 h-4 text-rose-400" /> };
    case 'rel_partner_date':
      return { title: `Hẹn hò ánh nến cùng ${partnerName}`, eyebrow: 'Lãng mạn · Sân khấu tương tác', icon: <Heart className="w-4 h-4 text-rose-300" /> };
    case 'rel_partner_rooftop':
      return { title: `Rượu vang Rooftop cùng ${partnerName}`, eyebrow: 'Lãng mạn · Tầng thượng Sài Gòn', icon: <Wine className="w-4 h-4 text-rose-300" /> };
    case 'rel_partner_cook':
      return { title: `Vào bếp cùng ${partnerName}`, eyebrow: 'Lãng mạn · Xóc chảo áp lửa 2D', icon: <Flame className="w-4 h-4 text-amber-300" /> };
    case 'rel_partner_gift':
      return { title: `Mở hộp quà tặng ${partnerName}`, eyebrow: 'Lãng mạn · Kéo ruy-băng bất ngờ', icon: <Heart className="w-4 h-4 text-rose-300" /> };
    case 'rel_partner_trip':
      return { title: `Resort hồ bơi cùng ${partnerName}`, eyebrow: 'Nghỉ dưỡng · Biệt thự riêng tư', icon: <Sparkles className="w-4 h-4 text-rose-300" /> };
    case 'rel_friends_sport':
      return { title: 'Sân Pickleball cùng hội bạn', eyebrow: 'Bạn bè · Rally trực tiếp 2D', icon: <Users className="w-4 h-4 text-sky-300" /> };
    case 'rel_friends_bbq':
      return { title: 'Tiệc nướng BBQ sân vườn', eyebrow: 'Bạn bè · Nướng than hoa tương tác', icon: <Flame className="w-4 h-4 text-amber-300" /> };
    case 'rel_friends_coffee':
      return { title: 'Cà phê cùng tri kỷ', eyebrow: 'Bạn bè · Trò chuyện & Gắn kết', icon: <Users className="w-4 h-4 text-amber-300" /> };
    case 'rel_friends_network':
      return { title: 'Lounge Kết nối Đối tác VIP', eyebrow: 'Quan hệ · Mở rộng mạng lưới', icon: <Wine className="w-4 h-4 text-amber-300" /> };
    case 'rel_parents_dinner':
      return { title: 'Bữa cơm sum vầy bên Bố Mẹ', eyebrow: 'Gia đình · Khoảnh khắc ấm áp', icon: <Home className="w-4 h-4 text-emerald-300" /> };
    case 'rel_parents_health':
      return { title: 'Chăm sóc sức khỏe Bố Mẹ', eyebrow: 'Gia đình · Tầm soát VIP', icon: <Home className="w-4 h-4 text-emerald-300" /> };
    case 'rel_parents_tea':
      return { title: 'Trà chiều tâm sự cùng Bố Mẹ', eyebrow: 'Gia đình · Bình an & Lời khuyên', icon: <Home className="w-4 h-4 text-amber-300" /> };
    case 'rel_parents_trip':
      return { title: 'Nghỉ dưỡng gia đình cùng Bố Mẹ', eyebrow: 'Gia đình · Biển xanh nắng ấm', icon: <Home className="w-4 h-4 text-sky-300" /> };
  }
}

export function ActivitySceneModal({
  activityId,
  state,
  onClose,
  onComplete,
}: ActivitySceneModalProps) {
  const [completed, setCompleted] = useState<CompletedSummary | null>(null);

  const isLeisure =
    activityId === 'fishing' ||
    activityId === 'chess' ||
    activityId === 'bar' ||
    activityId === 'golf' ||
    activityId === 'billiards' ||
    activityId === 'jazz';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const handleFinish: SceneCompletionHandler = (payload, badges, accent) => {
    const normalized: LeisureOutcomePayload =
      payload.skillKey && payload.skillGain
        ? {
            ...payload,
            skillDeltas: {
              ...(payload.skillDeltas || {}),
              [payload.skillKey]:
                (payload.skillDeltas?.[payload.skillKey] || 0) + payload.skillGain,
            },
          }
        : payload;
    onComplete(normalized, isLeisure);
    setCompleted({
      headline: payload.headline,
      story: payload.story,
      badges,
      accent,
    });
  };

  const header = getHeaderMeta(activityId, state);

  const renderInteractiveScene = () => {
    switch (activityId) {
      case 'fishing':
        return <FishingLakeGame state={state} onFinish={handleFinish} />;
      case 'billiards':
        return <BilliardsTableGame state={state} onFinish={handleFinish} />;
      case 'golf':
        return <GolfFairwayGame state={state} onFinish={handleFinish} />;
      case 'chess':
        return <XiangqiTacticalGame state={state} onFinish={handleFinish} />;
      case 'bar':
        return <CocktailShakerGame state={state} onFinish={handleFinish} />;
      case 'jazz':
        return <VinylJazzScene state={state} onFinish={handleFinish} />;
      case 'rel_pet_walk':
        return <PetParkFetchGame state={state} onFinish={handleFinish} />;
      case 'rel_pet_spa':
        return <PetSpaCanvas state={state} onFinish={handleFinish} />;
      case 'rel_pet_train':
        return <PetTrainingStage state={state} onFinish={handleFinish} />;
      case 'rel_partner_intimate':
        return <IntimateCinemaScene state={state} onFinish={handleFinish} />;
      case 'rel_partner_date':
        return <RomanceDateInteractive state={state} mode="date" onFinish={handleFinish} />;
      case 'rel_partner_rooftop':
        return <RomanceDateInteractive state={state} mode="rooftop" onFinish={handleFinish} />;
      case 'rel_partner_trip':
        return <RomanceDateInteractive state={state} mode="trip" onFinish={handleFinish} />;
      case 'rel_partner_cook':
        return <RomanceCookingGame state={state} onFinish={handleFinish} />;
      case 'rel_partner_gift':
        return <RomanceGiftUnboxScene state={state} onFinish={handleFinish} />;
      case 'rel_friends_sport':
        return <PickleballRallyGame state={state} onFinish={handleFinish} />;
      case 'rel_friends_bbq':
        return <BbqGrillGame state={state} onFinish={handleFinish} />;
      case 'rel_parents_dinner':
      case 'rel_parents_health':
      case 'rel_parents_tea':
      case 'rel_parents_trip':
      case 'rel_friends_coffee':
      case 'rel_friends_network':
        return <WarmGatheringStage state={state} kind={activityId} onFinish={handleFinish} />;
    }
  };

  const accentBorder =
    completed?.accent === 'rose'
      ? 'border-rose-300/35'
      : completed?.accent === 'amber'
        ? 'border-amber-300/35'
        : completed?.accent === 'sky'
          ? 'border-sky-300/35'
          : 'border-emerald-300/35';

  const accentText =
    completed?.accent === 'rose'
      ? 'text-rose-200'
      : completed?.accent === 'amber'
        ? 'text-amber-200'
        : completed?.accent === 'sky'
          ? 'text-sky-200'
          : 'text-emerald-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/82 backdrop-blur-xl animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl max-h-[94vh] flex flex-col rounded-[28px] bg-[#0c0e14]/95 border border-white/12 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Minimal Luxury Cinema Top Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
              {header.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[10.5px] font-medium tracking-wide uppercase text-stone-400 truncate">
                {header.eyebrow}
              </p>
              <h3 className="text-sm sm:text-base font-bold text-white truncate leading-tight">
                {header.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng sân khấu"
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Cinema Stage Body */}
        <div className="p-3.5 sm:p-5 overflow-y-auto thin-scroll">
          {!completed ? (
            renderInteractiveScene()
          ) : (
            <div
              className={`max-w-xl mx-auto my-4 sm:my-6 p-6 sm:p-7 rounded-3xl bg-white/[0.04] border ${accentBorder} text-center space-y-4`}
            >
              <div className="w-12 h-12 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center mx-auto">
                <CheckCircle2 className={`w-6 h-6 ${accentText}`} />
              </div>

              <div className="space-y-1.5">
                <h4 className="font-serif text-xl sm:text-2xl font-bold text-white leading-snug">
                  {completed.headline}
                </h4>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  {completed.story}
                </p>
              </div>

              {/* Clean Typographic Outcome Strip (Zero Pill Clutter) */}
              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold tabular-nums">
                {completed.badges.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-3">
                    {idx > 0 && <span className="text-stone-600">·</span>}
                    <span className={accentText}>{item}</span>
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="game-btn w-full sm:w-auto px-8 py-3 rounded-xl bg-[#f5efe2] hover:bg-white text-stone-950 text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Trở về nhịp sống
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
