import { useState } from 'react';
import {
  Coffee,
  Dumbbell,
  Flame,
  Gift,
  Heart,
  Home,
  PawPrint,
  Play,
  Shirt,
  Sparkles,
  Stethoscope,
  Users,
  Utensils,
  Wallet,
  Wine,
} from 'lucide-react';
import { ASSETS, PARTNER_CANDIDATES, PETS } from '../data/catalogs';
import type { GameState, RelationshipFocus } from '../types/game';
import { formatMoney, getPartnerProfile } from '../utils/engine';
import {
  getPetVisual,
  HERO_OUTFIT_SPRITES,
  PARTNER_OUTFIT_SPRITES,
} from '../utils/presentation';
import type { VisualActivityId } from './ActivitySceneModal';
import { ChromaSprite } from './ChromaSprite';
import { GameModalShell } from './GameModalShell';

interface RelationshipDrawerProps {
  state: GameState;
  initialFocus: RelationshipFocus;
  onClose: () => void;
  onOpenFinance: () => void;
  onOpenWardrobe: () => void;
  onOpenActivity: (activityId: VisualActivityId) => void;
  onCourtPartner: (candidateId: string) => void;
  onMarryPartner: () => void;
  onBreakupPartner: () => void;
  onDivorcePartner: () => void;
  onSetParentSupport: (amount: number) => void;
  onAdoptPet: (petId: string) => void;
  onReleasePet: () => void;
}

interface VisualTileProps {
  title: string;
  subtitle: string;
  costLabel: string;
  image: string;
  icon: React.ReactNode;
  disabled?: boolean;
  disabledReason?: string;
  highlight?: boolean;
  onClick: () => void;
}

function VisualActivityTile({
  title,
  subtitle,
  costLabel,
  image,
  icon,
  disabled,
  disabledReason,
  highlight,
  onClick,
}: VisualTileProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`game-btn group relative w-full h-28 rounded-2xl overflow-hidden border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
        highlight
          ? 'border-rose-300/45 hover:border-rose-200/75'
          : 'border-white/12 hover:border-amber-200/45'
      }`}
    >
      <img
        src={image}
        alt={title}
        referrerPolicy="no-referrer"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] via-[#0d1018]/60 to-black/30" />

      <div className="absolute top-2.5 inset-x-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-amber-200 tabular-nums drop-shadow">
          {icon}
          <span>{costLabel}</span>
        </span>
      </div>

      <div className="absolute bottom-2.5 inset-x-3 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold text-white leading-tight truncate drop-shadow">
            {title}
          </div>
          <div className="text-[10.5px] text-stone-200/90 mt-0.5 truncate">
            {disabled && disabledReason ? disabledReason : subtitle}
          </div>
        </div>
        <span className="w-6 h-6 rounded-full bg-[#f5efe2]/90 group-hover:bg-white text-stone-950 flex items-center justify-center shrink-0">
          <Play className="w-3 h-3 fill-current ml-0.5" />
        </span>
      </div>
    </button>
  );
}

export function RelationshipDrawer({
  state,
  initialFocus,
  onClose,
  onOpenFinance,
  onOpenWardrobe,
  onOpenActivity,
  onCourtPartner,
  onMarryPartner,
  onBreakupPartner,
  onDivorcePartner,
  onSetParentSupport,
  onAdoptPet,
  onReleasePet,
}: RelationshipDrawerProps) {
  const [tab, setTab] = useState<RelationshipFocus>(initialFocus);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('hotgirl');
  const [confirmBreakup, setConfirmBreakup] = useState(false);
  const [confirmDivorce, setConfirmDivorce] = useState(false);
  const [confirmReleasePet, setConfirmReleasePet] = useState(false);
  const partnerProf = getPartnerProfile(state);
  const selectedCand =
    PARTNER_CANDIDATES.find((c) => c.id === selectedCandidateId) || PARTNER_CANDIDATES[1];
  const heroSprite = HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull;
  const partnerSprite =
    PARTNER_OUTFIT_SPRITES[state.partnerOutfitId] || ASSETS.spritePartnerRed;
  const divorceSettlement = state.cash > 0 ? Math.round(state.cash * 0.25) : 0;

  const tabs: { id: RelationshipFocus; label: string; icon: React.ReactNode }[] = [
    { id: 'partner', label: 'Người thương', icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'parents', label: 'Bố Mẹ', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'pet', label: 'Thú cưng', icon: <PawPrint className="w-3.5 h-3.5" /> },
    { id: 'friends', label: 'Bạn bè', icon: <Users className="w-3.5 h-3.5" /> },
  ];

  return (
    <GameModalShell
      title="Những người quanh ta"
      subtitle="Chạm vào từng khoảnh khắc để bước vào không gian tương tác riêng cùng người thân"
      onClose={onClose}
      wide={tab === 'partner'}
      headerAction={
        <button
          type="button"
          onClick={onOpenFinance}
          className="game-btn px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-amber-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <Wallet className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sổ Tài Chính</span>
        </button>
      }
    >
      {/* Clean Minimal Tab Strip */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-white/[0.05] border border-white/8">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`py-2 px-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#f5efe2] text-stone-950'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: PARTNER */}
      {tab === 'partner' && (
        <div className="space-y-4">
          {state.partner.status === 'single' ? (
            <>
              {/* 7-Girlfriend Luxury Editorial Lookbook Strip */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] px-0.5">
                  <span className="text-stone-400 font-medium">
                    7 bóng hồng thượng lưu · Vuốt ngang để khám phá
                  </span>
                  <span className="text-rose-200/90 font-semibold tabular-nums">
                    {PARTNER_CANDIDATES.filter((c) => c.checkReq(state)).length}/
                    {PARTNER_CANDIDATES.length} sẵn sàng
                  </span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto thin-scroll pb-1.5 snap-x">
                  {PARTNER_CANDIDATES.map((cand) => {
                    const active = cand.id === selectedCand.id;
                    const unlocked = cand.checkReq(state);
                    return (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => setSelectedCandidateId(cand.id)}
                        className={`game-btn group relative w-[92px] sm:w-[100px] shrink-0 snap-start aspect-[3/4] rounded-2xl overflow-hidden border transition-all cursor-pointer ${
                          active
                            ? 'border-rose-300 ring-2 ring-rose-300/45 scale-[1.02]'
                            : 'border-white/12 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={ASSETS[cand.avatarKey]}
                          alt={cand.name}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/15 to-transparent" />
                        <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-[9.5px] font-bold text-amber-200 tabular-nums">
                          {cand.beauty}
                        </div>
                        <div className="absolute bottom-2 inset-x-1.5 text-center">
                          <div className="text-xs font-bold text-white truncate">{cand.name}</div>
                          <div
                            className={`text-[9.5px] font-medium ${
                              unlocked ? 'text-emerald-300' : 'text-rose-200/80'
                            }`}
                          >
                            {unlocked ? 'Sẵn sàng' : 'Chưa đủ chuẩn'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Candidate Full High-Res Editorial Portrait Spotlight Card */}
              <div className="rounded-[24px] overflow-hidden border border-rose-300/25 bg-[#15111b]/92">
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-5 relative h-80 sm:h-auto min-h-[310px] bg-[#140e18] overflow-hidden">
                    <img
                      key={selectedCand.id}
                      src={ASSETS[selectedCand.avatarKey]}
                      alt={selectedCand.name}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top anim-scene-pan"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#15111b] via-transparent to-black/20 pointer-events-none" />
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] pointer-events-none">
                      <span className="font-semibold text-amber-200/95 drop-shadow">
                        Nhan sắc {selectedCand.beauty}/100
                      </span>
                      <span className="text-rose-200/90 drop-shadow">
                        {selectedCand.checkReq(state) ? 'Đã mở khóa' : 'Chưa đủ chuẩn'}
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-2xl font-semibold text-white">
                          {selectedCand.name}
                        </h3>
                        <span className="text-xs font-semibold text-rose-300 inline-flex items-center gap-1 tabular-nums">
                          <Flame className="w-3.5 h-3.5" />
                          Cuốn hút {selectedCand.beauty}
                        </span>
                      </div>

                      <div className="text-xs font-medium text-amber-200/95">
                        {selectedCand.archetype}
                      </div>

                      <p className="text-xs sm:text-[13px] text-rose-100/95 italic leading-relaxed">
                        “{selectedCand.quote}”
                      </p>

                      <p className="text-xs text-stone-300 leading-relaxed">
                        {selectedCand.storyBio}
                      </p>

                      <div className="rounded-xl bg-white/[0.04] border border-white/8 px-3 py-2 text-[11.5px] text-emerald-200/95">
                        {selectedCand.perkText}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                        <span
                          className={
                            selectedCand.checkReq(state) ? 'text-emerald-300' : 'text-rose-300'
                          }
                        >
                          Tiêu chuẩn: {selectedCand.reqText}
                        </span>
                        <span className="text-stone-400">
                          Hẹn hò {formatMoney(selectedCand.monthlyCost)}/th
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!selectedCand.checkReq(state) || state.energy < 12}
                        onClick={() => onCourtPartner(selectedCand.id)}
                        className="game-btn w-full h-11 rounded-full bg-gradient-to-r from-rose-400 to-amber-300 hover:brightness-110 disabled:opacity-35 text-stone-950 text-xs sm:text-sm font-bold cursor-pointer disabled:cursor-not-allowed"
                      >
                        Chủ động làm quen &amp; mời hẹn tối nay
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : partnerProf ? (
            <div className="rounded-[24px] overflow-hidden border border-rose-300/25 bg-[#15111b]/92">
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 relative h-68 sm:h-auto min-h-[300px] bg-gradient-to-b from-[#2b1724] via-[#1b121c] to-[#120d16] flex items-end justify-center pt-3 overflow-hidden">
                  <div className="flex items-end justify-center h-full">
                    <div className="h-[92%] flex items-end anim-hero-alive">
                      <ChromaSprite
                        src={heroSprite}
                        alt={state.name}
                        className="h-full w-auto object-contain"
                        style={{ filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.65))' }}
                      />
                    </div>
                    <div className="-ml-10 h-[88%] flex items-end anim-partner-alive">
                      <ChromaSprite
                        src={partnerSprite}
                        alt={partnerProf.name}
                        className="h-full w-auto object-contain"
                        style={{ filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.65))' }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWardrobe}
                    className="game-btn absolute top-3 left-3 z-10 px-2.5 py-1.5 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shirt className="w-3.5 h-3.5" />
                    <span>Đổi đồ đôi</span>
                  </button>
                  <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#15111b] to-transparent pointer-events-none" />
                </div>

                <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold text-rose-300">
                          {state.partner.status === 'married' ? 'Bạn đời · Vợ chồng' : 'Đang yêu say đắm'}
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-white mt-0.5">
                          {partnerProf.name}
                        </h3>
                        <div className="text-xs text-amber-200/90 mt-0.5">{partnerProf.archetype}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10.5px] text-stone-400">Nồng nhiệt</div>
                        <div className="text-lg font-bold text-rose-300 tabular-nums">
                          {state.partner.bond}%
                        </div>
                      </div>
                    </div>

                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-400 to-amber-300 rounded-full transition-all duration-300"
                        style={{ width: `${state.partner.bond}%` }}
                      />
                    </div>

                    <p className="text-xs text-rose-100/95 italic leading-relaxed">
                      “{partnerProf.quote}”
                    </p>

                    <div className="text-[11px] text-emerald-200/95 bg-white/[0.04] rounded-xl px-3 py-2 border border-white/8 space-y-0.5">
                      <div>{partnerProf.perkText}</div>
                      <div className="text-stone-400">
                        Hẹn hò định kỳ {formatMoney(partnerProf.monthlyCost)}/th
                        {state.partner.status === 'married' && partnerProf.marryIncome > 0
                          ? ` · Bạn đời đóng góp +${formatMoney(partnerProf.marryIncome)}/th`
                          : ''}
                      </div>
                    </div>
                  </div>

                  {/* Visual Interactive Partner Scene Cards */}
                  <div className="space-y-2.5">
                    {/* Featured 3-Step Sensual 18+ Suite: Ban công · Bể bơi đêm · Phòng lụa ánh nến */}
                    <VisualActivityTile
                      title={`Đêm riêng tư 18+ cùng ${partnerProf.name}`}
                      subtitle="Ban công vang · Bồn tắm hoa hồng · Đêm nồng nhiệt (+24 Gắn kết)"
                      costLabel="0đ · -4 Lực"
                      image={ASSETS.sceneIntimateBedroom}
                      icon={<Flame className="w-3.5 h-3.5 text-rose-300" />}
                      highlight
                      disabled={state.energy < 4}
                      disabledReason="Cần 4 Lực"
                      onClick={() => onOpenActivity('rel_partner_intimate')}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <VisualActivityTile
                        title="Hẹn hò ánh nến"
                        subtitle="Rót vang · Khiêu vũ · Hôn tương tác"
                        costLabel="3.5 tr · -6 Lực"
                        image={ASSETS.sceneDateCandle}
                        icon={<Heart className="w-3.5 h-3.5 text-rose-300" />}
                        disabled={state.cash < 3.5 || state.energy < 6}
                        disabledReason={state.cash < 3.5 ? 'Thiếu tiền' : 'Thiếu lực'}
                        onClick={() => onOpenActivity('rel_partner_date')}
                      />

                      <VisualActivityTile
                        title="Ban công Penthouse & Vang"
                        subtitle="Ôm eo · Khiêu vũ tầng thượng"
                        costLabel="6.5 tr · -6 Lực"
                        image={ASSETS.sceneIntimateBalcony}
                        icon={<Wine className="w-3.5 h-3.5 text-amber-200" />}
                        highlight
                        disabled={state.cash < 6.5 || state.energy < 6}
                        disabledReason={state.cash < 6.5 ? 'Thiếu tiền' : 'Thiếu lực'}
                        onClick={() => onOpenActivity('rel_partner_rooftop')}
                      />

                      <VisualActivityTile
                        title="Vào bếp xóc chảo Steak"
                        subtitle="Mini-game áp lửa 2D · +12 Năng lượng"
                        costLabel="1.2 tr · -4 Lực"
                        image={ASSETS.sceneCozyKitchen}
                        icon={<Utensils className="w-3.5 h-3.5 text-emerald-300" />}
                        disabled={state.cash < 1.2 || state.energy < 4}
                        disabledReason={state.cash < 1.2 ? 'Thiếu tiền' : 'Thiếu lực'}
                        onClick={() => onOpenActivity('rel_partner_cook')}
                      />

                      <VisualActivityTile
                        title="Mở hộp quà bất ngờ"
                        subtitle="Kéo ruy-băng mở hộp nhung đỏ"
                        costLabel="Từ 12 tr · -3 Lực"
                        image={ASSETS.sceneDateCandle}
                        icon={<Gift className="w-3.5 h-3.5 text-rose-300" />}
                        disabled={state.cash < 12 || state.energy < 3}
                        disabledReason={state.cash < 12 ? 'Thiếu tiền' : 'Thiếu lực'}
                        onClick={() => onOpenActivity('rel_partner_gift')}
                      />
                    </div>

                    {state.partner.status === 'dating' ? (
                      <div className="space-y-2.5 pt-0.5">
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            disabled={state.partner.bond < 80 || state.cash < 80}
                            onClick={onMarryPartner}
                            className="game-btn col-span-2 py-2.5 px-4 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                          >
                            Cầu hôn &amp; Về chung nhà (80 tr · cần 80% gắn kết)
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmBreakup((v) => !v)}
                            className="game-btn py-2.5 px-3 rounded-full bg-white/[0.05] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-stone-300 hover:text-rose-200 text-xs font-medium cursor-pointer"
                          >
                            Chia tay
                          </button>
                        </div>

                        {confirmBreakup && (
                          <div className="rounded-2xl bg-rose-950/38 border border-rose-400/40 p-3.5 space-y-2.5">
                            <div className="text-xs font-bold text-rose-200">
                              Chủ động chia tay {partnerProf.name}?
                            </div>
                            <p className="text-[11px] text-stone-300 leading-relaxed">
                              Dừng lại văn minh để trở về độc thân và tự do gặp gỡ người phù hợp hơn
                              (-8 Niềm vui).
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmBreakup(false)}
                                className="game-btn py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-stone-200 text-xs font-semibold cursor-pointer"
                              >
                                Ở lại bên nàng
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmBreakup(false);
                                  onBreakupPartner();
                                }}
                                className="game-btn py-2 rounded-full bg-rose-500/85 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                              >
                                Xác nhận chia tay
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <VisualActivityTile
                          title="Nghỉ dưỡng bể bơi đêm hai người"
                          subtitle="Champagne · Ôm eo · Hôn ánh trăng"
                          costLabel="15 tr · -8 Lực"
                          image={ASSETS.sceneIntimatePool}
                          icon={<Sparkles className="w-3.5 h-3.5 text-amber-200" />}
                          highlight
                          disabled={state.cash < 15 || state.energy < 8}
                          disabledReason={state.cash < 15 ? 'Thiếu tiền' : 'Thiếu lực'}
                          onClick={() => onOpenActivity('rel_partner_trip')}
                        />

                        {!confirmDivorce ? (
                          <div className="flex justify-end pt-1">
                            <button
                              type="button"
                              onClick={() => setConfirmDivorce(true)}
                              className="game-btn px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[11px] font-medium text-stone-400 hover:text-rose-200 cursor-pointer"
                            >
                              Ly hôn
                            </button>
                          </div>
                        ) : (
                          <div className="rounded-2xl bg-rose-950/40 border border-rose-400/40 p-3.5 space-y-2.5">
                            <div className="text-xs font-bold text-rose-200">
                              Xác nhận ly hôn với {partnerProf.name}?
                            </div>
                            <p className="text-[11px] text-stone-300 leading-relaxed">
                              Thỏa thuận ly hôn văn minh: chia sẻ 25% tiền mặt hiện có (
                              {formatMoney(divorceSettlement)}), giảm 12 Niềm vui và trở về trạng
                              thái độc thân để bắt đầu chặng đường mới.
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDivorce(false)}
                                className="game-btn py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-stone-200 text-xs font-semibold cursor-pointer"
                              >
                                Giữ lại tổ ấm
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDivorce(false);
                                  onDivorcePartner();
                                }}
                                className="game-btn py-2 rounded-full bg-rose-500/85 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                              >
                                Xác nhận ly hôn
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* TAB 2: PARENTS */}
      {tab === 'parents' && (
        <div className="rounded-[24px] overflow-hidden border border-white/10 bg-white/[0.03]">
          <div className="relative h-44 w-full">
            <img
              src={ASSETS.charParents}
              alt="Bố Mẹ"
              decoding="async"
              className={`w-full h-full object-cover ${!state.parents.alive ? 'grayscale opacity-70' : ''}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12151d] via-[#12151d]/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                Mái nhà gốc · Gia đình
              </div>
              <h3 className="font-display text-2xl font-semibold text-white">
                Bố Mẹ {state.parents.alive ? `(${state.parents.age} tuổi)` : '(Đã khuất)'}
              </h3>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {state.parents.alive ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-black/25 border border-white/8 p-3.5">
                    <div className="text-xs text-stone-400">Sức khỏe bố mẹ</div>
                    <div className="text-lg font-bold text-white tabular-nums mt-0.5">
                      {state.parents.health}/100
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${state.parents.health}%` }}
                      />
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 border border-white/8 p-3.5">
                    <div className="text-xs text-stone-400">Gắn kết gia đình</div>
                    <div className="text-lg font-bold text-white tabular-nums mt-0.5">
                      {state.parents.bond}/100
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-amber-300 rounded-full transition-all duration-300"
                        style={{ width: `${state.parents.bond}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-200">Phụng dưỡng hàng tháng</span>
                    <span className="text-amber-200 font-semibold tabular-nums">
                      {state.parents.support === 0 ? 'Chưa gửi định kỳ' : `${formatMoney(state.parents.support)}/th`}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 2, 5, 15].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => onSetParentSupport(amt)}
                        className={`game-btn py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                          state.parents.support === amt
                            ? 'bg-[#f5efe2] text-stone-950 border-white'
                            : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-stone-200'
                        }`}
                      >
                        {amt === 0 ? '0 tr' : `${amt} tr`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visual Family Scene Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <VisualActivityTile
                    title="Về ăn cơm nhà"
                    subtitle="Gắp món · Rót trà · Ảnh gia đình (+15 Gắn kết)"
                    costLabel="0đ · -4 Lực"
                    image={ASSETS.sceneCozyKitchen}
                    icon={<Utensils className="w-3.5 h-3.5 text-amber-200" />}
                    disabled={state.energy < 4}
                    disabledReason="Cần 4 Lực"
                    onClick={() => onOpenActivity('rel_parents_dinner')}
                  />
                  <VisualActivityTile
                    title="Khám sức khỏe tổng quát VIP"
                    subtitle="+18 Khỏe Bố Mẹ · +16 Gắn kết"
                    costLabel="8 tr · -6 Lực"
                    image={ASSETS.bgLuxury}
                    icon={<Stethoscope className="w-3.5 h-3.5 text-emerald-300" />}
                    disabled={state.cash < 8 || state.energy < 6}
                    disabledReason={state.cash < 8 ? 'Thiếu tiền' : 'Thiếu lực'}
                    onClick={() => onOpenActivity('rel_parents_health')}
                  />
                  <VisualActivityTile
                    title="Trà chiều tâm sự"
                    subtitle="Rót trà sen · Hồi +12 Lực · +2 Tài chính"
                    costLabel="0đ · -4 Lực"
                    image={ASSETS.sceneChess}
                    icon={<Coffee className="w-3.5 h-3.5 text-amber-200" />}
                    disabled={state.energy < 4}
                    disabledReason="Cần 4 Lực"
                    onClick={() => onOpenActivity('rel_parents_tea')}
                  />
                  <VisualActivityTile
                    title="Đưa Bố Mẹ du lịch"
                    subtitle="+22 Gắn kết · +14 Khỏe · +3 Uy tín"
                    costLabel="14 tr · -8 Lực"
                    image={ASSETS.bgVilla}
                    icon={<Sparkles className="w-3.5 h-3.5 text-amber-200" />}
                    highlight
                    disabled={state.cash < 14 || state.energy < 8}
                    disabledReason={state.cash < 14 ? 'Thiếu tiền' : 'Thiếu lực'}
                    onClick={() => onOpenActivity('rel_parents_trip')}
                  />
                </div>
              </>
            ) : (
              <p className="text-sm text-stone-300 leading-relaxed">
                Bố mẹ đã ra đi thanh thản sau một đời vất vả vì con cái. Tình yêu thương của bố mẹ
                vẫn mãi ở lại trong tim bạn.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PET */}
      {tab === 'pet' && (
        <div className="rounded-[24px] overflow-hidden border border-white/10 bg-white/[0.03]">
          <div className="relative h-48 w-full overflow-hidden">
            <img
              src={ASSETS.charPet}
              alt="Thú cưng"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${!state.pet ? 'opacity-50 grayscale-[35%]' : 'opacity-80'}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12151d] via-[#12151d]/40 to-black/25" />
            {state.pet && (
              <div className="absolute right-4 bottom-2 h-36 pointer-events-none anim-hop">
                <ChromaSprite
                  src={getPetVisual(state.pet.id).src}
                  cropRegion={getPetVisual(state.pet.id).cropRegion}
                  alt={state.pet.name}
                  className="h-full w-auto object-contain"
                  style={{ filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.75))' }}
                />
              </div>
            )}
            <div className="absolute bottom-4 left-5 right-36">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Người bạn bốn chân · {PETS.length} giống quý
              </div>
              <h3 className="font-display text-2xl font-semibold text-white">
                {state.pet ? state.pet.name : 'Đón một người bạn nhỏ'}
              </h3>
              {state.pet && (
                <div className="text-xs font-semibold text-emerald-300 mt-1 tabular-nums">
                  Độ quấn chủ {state.pet.bond}%
                </div>
              )}
            </div>
          </div>

          <div className="p-5 space-y-4">
            {state.pet ? (
              <>
                <p className="text-xs text-stone-300 leading-relaxed">{state.pet.desc}</p>
                <div className="text-xs text-emerald-200/95 bg-black/25 rounded-xl px-3.5 py-2.5 border border-white/8">
                  +{state.pet.happy} Niềm vui · +{state.pet.health} Sức khỏe mỗi tháng · Chăm sóc{' '}
                  {formatMoney(state.pet.monthlyCost)}/th
                </div>

                {/* Visual Pet Activity Scene Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <VisualActivityTile
                    title="Dạo công viên bắt bóng"
                    subtitle="Ném bóng 60fps · Bé chạy bắt mồi"
                    costLabel="0đ · -4 Lực"
                    image={ASSETS.scenePetPark}
                    icon={<PawPrint className="w-3.5 h-3.5 text-emerald-300" />}
                    disabled={state.energy < 4}
                    disabledReason="Cần 4 Lực"
                    onClick={() => onOpenActivity('rel_pet_walk')}
                  />
                  <VisualActivityTile
                    title="Spa tắm bọt & Chụp ảnh"
                    subtitle="Xoa tạo bọt · Xả nước · Studio"
                    costLabel="2.5 tr · -4 Lực"
                    image={ASSETS.scenePetSpa}
                    icon={<Sparkles className="w-3.5 h-3.5 text-amber-200" />}
                    disabled={state.cash < 2.5 || state.energy < 4}
                    disabledReason={state.cash < 2.5 ? 'Thiếu tiền' : 'Thiếu lực'}
                    onClick={() => onOpenActivity('rel_pet_spa')}
                  />
                  <VisualActivityTile
                    title="Huấn luyện nhảy vòng"
                    subtitle="Nhảy vòng sáng · Xoay 360°"
                    costLabel="1.5 tr · -5 Lực"
                    image={ASSETS.scenePetPark}
                    icon={<Heart className="w-3.5 h-3.5 text-sky-300" />}
                    disabled={state.cash < 1.5 || state.energy < 5}
                    disabledReason={state.cash < 1.5 ? 'Thiếu tiền' : 'Thiếu lực'}
                    onClick={() => onOpenActivity('rel_pet_train')}
                  />
                </div>

                {/* Release / Rehome Pet — never locked into a pet forever */}
                {!confirmReleasePet ? (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setConfirmReleasePet(true)}
                      className="game-btn px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[11px] font-medium text-stone-400 hover:text-rose-200 cursor-pointer"
                    >
                      Ngưng nuôi / Đổi thú cưng khác
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-rose-950/38 border border-rose-400/40 p-3.5 space-y-2.5">
                    <div className="text-xs font-bold text-rose-200">
                      Gửi {state.pet.name} cho người quen nuôi hộ?
                    </div>
                    <p className="text-[11px] text-stone-300 leading-relaxed">
                      Dừng ngay chi phí chăm sóc {formatMoney(state.pet.monthlyCost)}/tháng (-4 Niềm
                      vui), sau đó bạn có thể sống tự do hoặc đón thú cưng khác bất cứ lúc nào.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReleasePet(false)}
                        className="game-btn py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-stone-200 text-xs font-semibold cursor-pointer"
                      >
                        Giữ bé lại
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmReleasePet(false);
                          onReleasePet();
                        }}
                        className="game-btn py-2 rounded-full bg-rose-500/85 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Xác nhận ngưng nuôi
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PETS.map((pet) => {
                  const pv = getPetVisual(pet.id);
                  return (
                    <div
                      key={pet.id}
                      className="rounded-2xl bg-black/30 border border-white/10 hover:border-emerald-300/35 transition-colors p-3.5 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-b from-white/[0.06] to-black/40 border border-white/10 flex items-end justify-center p-1.5 shrink-0 overflow-hidden">
                          <ChromaSprite
                            src={pv.src}
                            cropRegion={pv.cropRegion}
                            alt={pet.name}
                            className="h-full w-auto object-contain"
                            style={{ filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.65))' }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-white leading-snug">
                            {pet.name}
                          </div>
                          <div className="text-[11px] text-stone-400 mt-0.5 line-clamp-2 leading-relaxed">
                            {pet.desc}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/8">
                        <div className="text-[10.5px] text-emerald-300 leading-snug tabular-nums">
                          +{pet.happy} Vui · +{pet.health} Khỏe
                          <div className="text-stone-400">
                            Nuôi {formatMoney(pet.monthlyCost)}/th
                            {pet.rep > 0 ? ` · +${pet.rep} Uy tín` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={state.cash < pet.buyPrice}
                          onClick={() => onAdoptPet(pet.id)}
                          className="game-btn px-3.5 py-2 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 text-xs font-bold shrink-0 cursor-pointer disabled:cursor-not-allowed tabular-nums"
                        >
                          Đón ({formatMoney(pet.buyPrice)})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: FRIENDS */}
      {tab === 'friends' && (
        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                Vòng tròn xã hội
              </div>
              <h3 className="font-display text-2xl font-semibold text-white mt-0.5">
                Bạn bè &amp; Đối tác
              </h3>
            </div>
            <Sparkles className="w-5 h-5 text-sky-300 shrink-0 mt-1" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-black/25 border border-white/8 p-3.5">
              <div className="text-xs text-stone-400">Thân thiết bạn bè</div>
              <div className="text-xl font-bold text-white tabular-nums mt-0.5">
                {state.friends.bond}/100
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/8 p-3.5">
              <div className="text-xs text-stone-400">Mạng lưới đối tác</div>
              <div className="text-xl font-bold text-sky-300 tabular-nums mt-0.5">
                {state.friends.network} mối
              </div>
            </div>
          </div>

          {/* Visual Friends & Networking Scene Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <VisualActivityTile
              title="Cà phê hội bạn thân"
              subtitle="Thưởng cà phê · +12 Bạn bè · +2 Tài chính"
              costLabel="1.5 tr · -5 Lực"
              image={ASSETS.bgStudio}
              icon={<Coffee className="w-3.5 h-3.5 text-sky-300" />}
              disabled={state.cash < 1.5 || state.energy < 5}
              disabledReason={state.cash < 1.5 ? 'Thiếu tiền' : 'Thiếu lực'}
              onClick={() => onOpenActivity('rel_friends_coffee')}
            />

            <VisualActivityTile
              title="Tiệc tối doanh nhân"
              subtitle="Nâng ly VIP · +10 Đối tác · +5 Uy tín"
              costLabel="5 tr · -8 Lực"
              image={ASSETS.sceneBar}
              icon={<Users className="w-3.5 h-3.5 text-violet-300" />}
              highlight
              disabled={state.cash < 5 || state.energy < 8}
              disabledReason={state.cash < 5 ? 'Thiếu tiền' : 'Thiếu lực'}
              onClick={() => onOpenActivity('rel_friends_network')}
            />

            <VisualActivityTile
              title="Đấu Pickleball 2D"
              subtitle="Mini-game đỡ bóng · +12 Bạn bè · +10 Khỏe"
              costLabel="1 tr · -8 Lực"
              image={ASSETS.sceneGolf}
              icon={<Dumbbell className="w-3.5 h-3.5 text-emerald-300" />}
              disabled={state.cash < 1 || state.energy < 8}
              disabledReason={state.cash < 1 ? 'Thiếu tiền' : 'Thiếu lực'}
              onClick={() => onOpenActivity('rel_friends_sport')}
            />

            <VisualActivityTile
              title="Tiệc nướng BBQ sân vườn"
              subtitle="Canh lửa lật xiên · +13 Bạn bè · +15 Vui"
              costLabel="2.5 tr · -6 Lực"
              image={ASSETS.sceneCozyKitchen}
              icon={<Flame className="w-3.5 h-3.5 text-amber-300" />}
              disabled={state.cash < 2.5 || state.energy < 6}
              disabledReason={state.cash < 2.5 ? 'Thiếu tiền' : 'Thiếu lực'}
              onClick={() => onOpenActivity('rel_friends_bbq')}
            />
          </div>
        </div>
      )}
    </GameModalShell>
  );
}
