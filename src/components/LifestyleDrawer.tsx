import { useState } from 'react';
import { Car, Check, Coffee, Heart, Home, Shirt, Utensils, Wallet } from 'lucide-react';
import {
  ASSETS,
  CARS,
  FOOD_TIERS,
  HOUSES,
  LEISURE_TIERS,
  OUTFITS,
  PARTNER_OUTFITS,
} from '../data/catalogs';
import type { GameState, LifestyleFocus } from '../types/game';
import {
  formatMoney,
  getCar,
  getHouse,
  getOutfit,
  getPartnerOutfit,
  getPartnerProfile,
} from '../utils/engine';
import { HERO_OUTFIT_SPRITES, PARTNER_OUTFIT_SPRITES } from '../utils/presentation';
import { ChromaSprite } from './ChromaSprite';
import { GameModalShell } from './GameModalShell';

interface LifestyleDrawerProps {
  state: GameState;
  initialFocus?: LifestyleFocus;
  onClose: () => void;
  onOpenFinance: () => void;
  onSelectOutfit: (outfitId: string) => void;
  onSellOutfit: (outfitId: string) => void;
  onSelectPartnerOutfit: (outfitId: string) => void;
  onSellPartnerOutfit: (outfitId: string) => void;
  onSelectHouse: (houseId: string) => void;
  onSellHouse: (houseId: string) => void;
  onSelectCar: (carId: string) => void;
  onSellCar: (carId: string) => void;
  onSelectFood: (foodId: string) => void;
  onSelectLeisure: (leisureId: string) => void;
}

export function LifestyleDrawer({
  state,
  initialFocus = 'outfit',
  onClose,
  onOpenFinance,
  onSelectOutfit,
  onSellOutfit,
  onSelectPartnerOutfit,
  onSellPartnerOutfit,
  onSelectHouse,
  onSellHouse,
  onSelectCar,
  onSellCar,
  onSelectFood,
  onSelectLeisure,
}: LifestyleDrawerProps) {
  const [tab, setTab] = useState<LifestyleFocus>(initialFocus);
  const [wardrobeTarget, setWardrobeTarget] = useState<'hero' | 'partner'>('hero');
  const [confirmSellKey, setConfirmSellKey] = useState<string | null>(null);
  const currentOutfit = getOutfit(state);
  const currentPartnerOutfit = getPartnerOutfit(state);
  const partnerProf = getPartnerProfile(state);
  const hasPartner = state.partner.status !== 'single' && Boolean(partnerProf);
  const activeWardrobeTarget = hasPartner ? wardrobeTarget : 'hero';
  const currentHouse = getHouse(state);
  const currentCar = getCar(state);

  return (
    <GameModalShell
      title="Phong cách & Tài sản sống"
      subtitle="Đổi trang phục, nâng cấp tổ ấm, lên đời xe mới và cân đối nhịp sinh hoạt"
      onClose={onClose}
      wide
      headerAction={
        <button
          type="button"
          onClick={onOpenFinance}
          className="game-btn px-3.5 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/12 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Wallet className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tài chính</span>
        </button>
      }
    >
      {/* Unified Apple-Glass Segmented Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-white/[0.05] border border-white/10">
        {(
          [
            { id: 'outfit', label: 'Quần áo', icon: <Shirt className="w-3.5 h-3.5" /> },
            { id: 'house', label: 'Nhà ở', icon: <Home className="w-3.5 h-3.5" /> },
            { id: 'car', label: 'Xe cộ', icon: <Car className="w-3.5 h-3.5" /> },
            { id: 'daily', label: 'Ăn & Chơi', icon: <Coffee className="w-3.5 h-3.5" /> },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`game-btn py-2 px-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#f5efe2] text-stone-950 shadow-sm'
                : 'text-stone-300 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Quiet Cash Context Strip */}
      <div className="flex items-center justify-between text-xs text-stone-400 px-1">
        <span>Chạm chọn để thay đổi trực tiếp trên màn hình chính</span>
        <span className="text-amber-200 font-semibold tabular-nums">
          Tiền mặt: {formatMoney(state.cash)}
        </span>
      </div>

      {/* TAB 1: WARDROBE / OUTFITS FOR BOTH HUSBAND & WIFE/GIRLFRIEND */}
      {tab === 'outfit' && (
        <div className="space-y-4">
          {/* Switcher between Husband & Wife/Girlfriend Wardrobe */}
          {hasPartner && partnerProf && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-white/[0.04] border border-white/10">
              <button
                type="button"
                onClick={() => setWardrobeTarget('hero')}
                className={`game-btn py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeWardrobeTarget === 'hero'
                    ? 'bg-[#f5efe2] text-stone-950'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Shirt className="w-3.5 h-3.5" />
                <span className="truncate">
                  Đồ của {state.name} {state.partner.status === 'married' ? '(Chồng)' : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setWardrobeTarget('partner')}
                className={`game-btn py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeWardrobeTarget === 'partner'
                    ? 'bg-gradient-to-r from-rose-300 to-amber-200 text-stone-950'
                    : 'text-rose-200 hover:text-white'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span className="truncate">
                  Đồ của {partnerProf.name} {state.partner.status === 'married' ? '(Vợ)' : ''}
                </span>
              </button>
            </div>
          )}

          {activeWardrobeTarget === 'hero' ? (
            <>
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 flex items-center gap-3.5">
                <div className="w-16 h-20 rounded-2xl bg-gradient-to-b from-white/[0.08] to-black/30 border border-amber-200/30 flex items-end justify-center overflow-hidden pt-1 shrink-0">
                  <ChromaSprite
                    src={HERO_OUTFIT_SPRITES[currentOutfit.id] || ASSETS.spriteHeroFull}
                    alt={currentOutfit.name}
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-amber-200/90">
                    {state.name} đang mặc
                  </div>
                  <div className="text-base font-bold text-white truncate">{currentOutfit.name}</div>
                  <div className="text-xs text-stone-400 mt-0.5">{currentOutfit.vibe}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {OUTFITS.map((o) => {
                  const isCurr = state.outfitId === o.id;
                  const isOwned = o.buyPrice === 0 || (state.ownedOutfits || ['casual']).includes(o.id);
                  const canSelect = isOwned || state.cash >= o.buyPrice;
                  return (
                    <div
                      key={o.id}
                      className={`rounded-3xl overflow-hidden border flex flex-col ${
                        isCurr
                          ? 'bg-amber-300/10 border-amber-200/50'
                          : 'bg-white/[0.03] border-white/10'
                      }`}
                    >
                      <div className="relative h-56 w-full overflow-hidden bg-gradient-to-b from-[#202634] via-[#151923] to-[#0f121a] flex items-end justify-center pt-3">
                        <ChromaSprite
                          src={HERO_OUTFIT_SPRITES[o.id] || ASSETS.spriteHeroFull}
                          alt={o.name}
                          className="h-full w-auto object-contain"
                          style={{ filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.6))' }}
                        />
                        {isCurr && (
                          <span className="absolute top-3 right-3.5 text-[11px] font-semibold text-emerald-300 drop-shadow">
                            Đang mặc
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-white">{o.name}</div>
                          <div className="text-xs text-stone-400 mt-0.5 leading-snug">{o.vibe}</div>
                          {(o.repBonus > 0 || o.happyBonus > 0) && (
                            <div className="text-[11px] text-amber-200/90 mt-1.5 font-medium">
                              +{o.repBonus} Uy tín · +{o.happyBonus} Niềm vui
                            </div>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          <button
                            type="button"
                            disabled={isCurr || !canSelect}
                            onClick={() => {
                              setConfirmSellKey(null);
                              onSelectOutfit(o.id);
                            }}
                            className={`game-btn w-full h-9 rounded-full text-xs font-bold cursor-pointer disabled:cursor-not-allowed ${
                              isCurr
                                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/25'
                                : canSelect
                                  ? 'bg-[#f5efe2] hover:bg-white text-stone-950'
                                  : 'bg-white/[0.06] text-stone-500'
                            }`}
                          >
                            {isCurr ? (
                              <span className="inline-flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Đang mặc
                              </span>
                            ) : isOwned ? (
                              'Mặc bộ này'
                            ) : (
                              `Mua ${formatMoney(o.buyPrice)}`
                            )}
                          </button>

                          {isOwned && o.buyPrice > 0 && (() => {
                            const sellKey = `hero-outfit-${o.id}`;
                            const resale = Math.round(o.buyPrice * 0.65 * 10) / 10;
                            return confirmSellKey === sellKey ? (
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setConfirmSellKey(null)}
                                  className="game-btn h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-[11px] font-medium text-stone-300 cursor-pointer"
                                >
                                  Giữ lại
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmSellKey(null);
                                    onSellOutfit(o.id);
                                  }}
                                  className="game-btn h-8 rounded-full bg-rose-500/85 hover:bg-rose-500 text-[11px] font-bold text-white cursor-pointer tabular-nums"
                                >
                                  Bán +{formatMoney(resale)}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmSellKey(sellKey)}
                                className="game-btn w-full h-8 rounded-full bg-white/[0.03] hover:bg-rose-500/15 border border-white/8 hover:border-rose-400/35 text-[11px] font-medium text-stone-400 hover:text-rose-200 cursor-pointer tabular-nums"
                              >
                                Pass lại (+{formatMoney(resale)})
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl bg-rose-500/[0.07] border border-rose-300/25 p-3.5 flex items-center gap-3.5">
                <div className="w-16 h-20 rounded-2xl bg-gradient-to-b from-rose-300/15 to-black/35 border border-rose-300/35 flex items-end justify-center overflow-hidden pt-1 shrink-0">
                  <ChromaSprite
                    src={
                      PARTNER_OUTFIT_SPRITES[currentPartnerOutfit.id] || ASSETS.spritePartnerRed
                    }
                    alt={currentPartnerOutfit.name}
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-rose-200/90">
                    {partnerProf?.name || 'Người thương'} đang diện
                  </div>
                  <div className="text-base font-bold text-white truncate">
                    {currentPartnerOutfit.name}
                  </div>
                  <div className="text-xs text-stone-300 mt-0.5">{currentPartnerOutfit.vibe}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PARTNER_OUTFITS.map((o) => {
                  const isCurr = (state.partnerOutfitId || 'red_silk') === o.id;
                  const isOwned =
                    o.buyPrice === 0 || (state.ownedPartnerOutfits || ['red_silk']).includes(o.id);
                  const canSelect = isOwned || state.cash >= o.buyPrice;
                  return (
                    <div
                      key={o.id}
                      className={`rounded-3xl overflow-hidden border flex flex-col ${
                        isCurr
                          ? 'bg-rose-400/12 border-rose-300/55'
                          : 'bg-white/[0.03] border-white/10'
                      }`}
                    >
                      <div className="relative h-60 w-full overflow-hidden bg-gradient-to-b from-[#2e1726] via-[#1b121c] to-[#110d15] flex items-end justify-center pt-3">
                        <ChromaSprite
                          src={PARTNER_OUTFIT_SPRITES[o.id] || ASSETS.spritePartnerRed}
                          alt={o.name}
                          className="h-full w-auto object-contain"
                          style={{ filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.65))' }}
                        />
                        {isCurr && (
                          <span className="absolute top-3 right-3.5 text-[11px] font-semibold text-rose-200 drop-shadow">
                            Đang mặc
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-white">{o.name}</div>
                          <div className="text-xs text-stone-400 mt-0.5 leading-snug">{o.vibe}</div>
                          {(o.repBonus > 0 || o.happyBonus > 0) && (
                            <div className="text-[11px] text-rose-200/95 mt-1.5 font-medium">
                              +{o.repBonus} Uy tín · +{o.happyBonus} Niềm vui
                            </div>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          <button
                            type="button"
                            disabled={isCurr || !canSelect}
                            onClick={() => {
                              setConfirmSellKey(null);
                              onSelectPartnerOutfit(o.id);
                            }}
                            className={`game-btn w-full h-9 rounded-full text-xs font-bold cursor-pointer disabled:cursor-not-allowed ${
                              isCurr
                                ? 'bg-rose-400/20 text-rose-100 border border-rose-300/35'
                                : canSelect
                                  ? 'bg-gradient-to-r from-rose-300 to-amber-200 hover:brightness-110 text-stone-950'
                                  : 'bg-white/[0.06] text-stone-500'
                            }`}
                          >
                            {isCurr ? (
                              <span className="inline-flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Đang mặc
                              </span>
                            ) : isOwned ? (
                              `Chọn cho ${partnerProf?.name || 'nàng'}`
                            ) : (
                              `Mua tặng ${formatMoney(o.buyPrice)}`
                            )}
                          </button>

                          {isOwned && o.buyPrice > 0 && (() => {
                            const sellKey = `partner-outfit-${o.id}`;
                            const resale = Math.round(o.buyPrice * 0.65 * 10) / 10;
                            return confirmSellKey === sellKey ? (
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setConfirmSellKey(null)}
                                  className="game-btn h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-[11px] font-medium text-stone-300 cursor-pointer"
                                >
                                  Giữ lại
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmSellKey(null);
                                    onSellPartnerOutfit(o.id);
                                  }}
                                  className="game-btn h-8 rounded-full bg-rose-500/85 hover:bg-rose-500 text-[11px] font-bold text-white cursor-pointer tabular-nums"
                                >
                                  Bán +{formatMoney(resale)}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmSellKey(sellKey)}
                                className="game-btn w-full h-8 rounded-full bg-white/[0.03] hover:bg-rose-500/15 border border-white/8 hover:border-rose-400/35 text-[11px] font-medium text-stone-400 hover:text-rose-200 cursor-pointer tabular-nums"
                              >
                                Pass lại (+{formatMoney(resale)})
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: HOUSES */}
      {tab === 'house' && (
        <div className="space-y-3">
          {HOUSES.map((h) => {
            const isCurr = state.houseId === h.id;
            const isPurchased = h.owned && state.ownedHouses.includes(h.id);
            const isOwned = !h.owned || isPurchased;
            const canSelect = isOwned || state.cash >= h.buyPrice;
            const sellKey = `house-${h.id}`;
            const sellPrice = Math.round(h.buyPrice * 0.9);
            return (
              <div
                key={h.id}
                className={`rounded-2xl overflow-hidden border p-3 space-y-2.5 ${
                  isCurr
                    ? 'bg-emerald-500/10 border-emerald-400/45'
                    : 'bg-white/[0.03] border-white/10'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <img
                    src={ASSETS[h.bg]}
                    alt={h.name}
                    className="w-full sm:w-32 h-28 sm:h-22 rounded-xl object-cover border border-white/10 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white">{h.name}</div>
                    <div className="text-xs text-stone-400 mt-0.5">{h.vibe}</div>
                    <div className="text-[11px] text-stone-300 mt-1 tabular-nums">
                      Sinh hoạt {formatMoney(h.monthlyCost)}/th · +{h.happy} Niềm vui · +{h.health} Khỏe
                      {h.rep > 0 ? ` · +${h.rep} Uy tín` : ''}
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isCurr || !canSelect}
                      onClick={() => {
                        setConfirmSellKey(null);
                        onSelectHouse(h.id);
                      }}
                      className={`game-btn px-4 h-9 rounded-full text-xs font-bold shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                        isCurr
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/25'
                          : canSelect
                            ? 'bg-[#f5efe2] hover:bg-white text-stone-950'
                            : 'bg-white/[0.06] text-stone-500'
                      }`}
                    >
                      {isCurr ? (
                        <span className="inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Đang ở
                        </span>
                      ) : isOwned ? (
                        'Chuyển vào'
                      ) : (
                        `Mua ${formatMoney(h.buyPrice)}`
                      )}
                    </button>

                    {isPurchased && confirmSellKey !== sellKey && (
                      <button
                        type="button"
                        onClick={() => setConfirmSellKey(sellKey)}
                        className="game-btn px-3 h-7 rounded-full bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[11px] font-medium text-stone-400 hover:text-rose-200 cursor-pointer tabular-nums whitespace-nowrap"
                      >
                        Bán {formatMoney(sellPrice)}
                      </button>
                    )}
                  </div>
                </div>

                {isPurchased && confirmSellKey === sellKey && (
                  <div className="rounded-xl bg-rose-950/35 border border-rose-400/35 p-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11.5px] text-rose-100">
                      Bán <strong>{h.name}</strong> thu về{' '}
                      <strong className="text-emerald-300 tabular-nums">
                        {formatMoney(sellPrice)}
                      </strong>
                      ?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmSellKey(null)}
                        className="game-btn px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-semibold text-stone-200 cursor-pointer"
                      >
                        Giữ nhà
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmSellKey(null);
                          onSellHouse(h.id);
                        }}
                        className="game-btn px-3.5 py-1.5 rounded-full bg-rose-500/85 hover:bg-rose-500 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Xác nhận bán
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: VEHICLES */}
      {tab === 'car' && (
        <div className="space-y-3">
          {CARS.map((c) => {
            const isCurr = state.carId === c.id;
            const isPurchased = c.buyPrice > 0 && state.ownedCars.includes(c.id);
            const isOwned = c.buyPrice === 0 || isPurchased;
            const canSelect = isOwned || state.cash >= c.buyPrice;
            const sellKey = `car-${c.id}`;
            const sellPrice = Math.round(c.buyPrice * 0.8);
            return (
              <div
                key={c.id}
                className={`rounded-2xl overflow-hidden border p-3 space-y-2.5 ${
                  isCurr
                    ? 'bg-sky-400/10 border-sky-300/45'
                    : 'bg-white/[0.03] border-white/10'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <img
                    src={ASSETS[c.img]}
                    alt={c.name}
                    className={`w-full sm:w-32 h-28 sm:h-22 rounded-xl object-cover border border-white/10 shrink-0 ${
                      c.id === 'bus' ? 'grayscale opacity-75' : ''
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white">{c.name}</div>
                    <div className="text-xs text-stone-400 mt-0.5">{c.vibe}</div>
                    <div className="text-[11px] text-stone-300 mt-1 tabular-nums">
                      Nuôi xe {formatMoney(c.monthlyCost)}/th · +{c.happy} Niềm vui
                      {c.rep > 0 ? ` · +${c.rep} Uy tín/th` : ''}
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isCurr || !canSelect}
                      onClick={() => {
                        setConfirmSellKey(null);
                        onSelectCar(c.id);
                      }}
                      className={`game-btn px-4 h-9 rounded-full text-xs font-bold shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                        isCurr
                          ? 'bg-sky-400/20 text-sky-200 border border-sky-400/25'
                          : canSelect
                            ? 'bg-[#f5efe2] hover:bg-white text-stone-950'
                            : 'bg-white/[0.06] text-stone-500'
                      }`}
                    >
                      {isCurr ? 'Đang đi' : isOwned ? 'Chọn xe' : `Mua ${formatMoney(c.buyPrice)}`}
                    </button>

                    {isPurchased && confirmSellKey !== sellKey && (
                      <button
                        type="button"
                        onClick={() => setConfirmSellKey(sellKey)}
                        className="game-btn px-3 h-7 rounded-full bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 text-[11px] font-medium text-stone-400 hover:text-rose-200 cursor-pointer tabular-nums whitespace-nowrap"
                      >
                        Bán {formatMoney(sellPrice)}
                      </button>
                    )}
                  </div>
                </div>

                {isPurchased && confirmSellKey === sellKey && (
                  <div className="rounded-xl bg-rose-950/35 border border-rose-400/35 p-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11.5px] text-rose-100">
                      Bán <strong>{c.name}</strong> thu về{' '}
                      <strong className="text-emerald-300 tabular-nums">
                        {formatMoney(sellPrice)}
                      </strong>
                      ?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmSellKey(null)}
                        className="game-btn px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-semibold text-stone-200 cursor-pointer"
                      >
                        Giữ xe
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmSellKey(null);
                          onSellCar(c.id);
                        }}
                        className="game-btn px-3.5 py-1.5 rounded-full bg-rose-500/85 hover:bg-rose-500 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Xác nhận bán
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: FOOD & LEISURE */}
      {tab === 'daily' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative h-24 rounded-2xl overflow-hidden border border-white/10">
              <img src={ASSETS[currentHouse.bg]} alt={currentHouse.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-2 left-3 right-3">
                <div className="text-[10px] text-amber-200/90">Tổ ấm</div>
                <div className="text-xs font-bold text-white truncate">{currentHouse.name}</div>
              </div>
            </div>
            <div className="relative h-24 rounded-2xl overflow-hidden border border-white/10">
              <img src={ASSETS[currentCar.img]} alt={currentCar.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-2 left-3 right-3">
                <div className="text-[10px] text-sky-200/90">Phương tiện</div>
                <div className="text-xs font-bold text-white truncate">{currentCar.name}</div>
              </div>
            </div>
          </div>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-emerald-300" />
              <span>Chế độ ăn uống hàng ngày</span>
            </h3>
            {FOOD_TIERS.map((f) => {
              const active = state.foodId === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelectFood(f.id)}
                  className={`game-btn w-full text-left rounded-2xl border p-3.5 flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-emerald-500/12 border-emerald-400/45'
                      : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/8'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-white">{f.name}</div>
                    <div className="text-xs text-stone-400 mt-0.5">
                      Sức khỏe +{f.health}/th · Niềm vui +{f.happy}/th
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-200 tabular-nums shrink-0">
                    {formatMoney(f.monthlyCost)}/th
                  </span>
                </button>
              );
            })}
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
              <Coffee className="w-3.5 h-3.5 text-amber-200" />
              <span>Giải trí &amp; Nghỉ ngơi</span>
            </h3>
            {LEISURE_TIERS.map((l) => {
              const active = state.leisureId === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectLeisure(l.id)}
                  className={`game-btn w-full text-left rounded-2xl border p-3.5 flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-amber-300/12 border-amber-200/50'
                      : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/8'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-white">{l.name}</div>
                    <div className="text-xs text-stone-400 mt-0.5">
                      Niềm vui +{l.happy}/th · Năng lượng tối đa +{l.energyBonus}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-200 tabular-nums shrink-0">
                    {formatMoney(l.monthlyCost)}/th
                  </span>
                </button>
              );
            })}
          </section>
        </div>
      )}
    </GameModalShell>
  );
}
