import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { ASSETS, ORIGINS } from '../data/catalogs';
import type { GameState, OriginId } from '../types/game';
import { getLifeChapter } from '../utils/engine';
import { ChromaSprite } from './ChromaSprite';

interface StartScreenProps {
  savedGame: GameState | null;
  onStartNew: (name: string, origin: OriginId) => void;
  onContinue: () => void;
}

export function StartScreen({ savedGame, onStartNew, onContinue }: StartScreenProps) {
  const [name, setName] = useState('Minh Tú');
  const [origin, setOrigin] = useState<OriginId>('hustler');
  const [showSetup, setShowSetup] = useState(false);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#080a10] text-[#f7f5f0] flex flex-col justify-between">
      {/* Full-bleed Iconic Golden-Hour Penthouse Terrace Key Art */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={ASSETS.sceneStartHero}
          alt="Nhịp Đời — Penthouse hoàng hôn"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[72%_center] sm:object-center scale-[1.015] transition-transform duration-1000"
        />
        {/* Quiet editorial directional scrim — protects left typography while keeping the couple radiant on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080a10]/92 via-[#080a10]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080a10]/88 via-transparent to-[#080a10]/38" />
      </div>

      {/* Top Subtle Brand Header */}
      <header className="relative z-20 px-6 sm:px-12 lg:px-16 pt-7 sm:pt-10 flex items-center justify-between">
        <div className="text-[11px] font-medium tracking-[0.26em] text-amber-200/85">
          Đời sống · Cảm xúc · Tài chính
        </div>
        {savedGame && !savedGame.gameOver && !showSetup && (
          <div className="hidden sm:block text-xs text-stone-300/85 tabular-nums">
            {savedGame.name} · Tuổi {savedGame.age} · Tháng {savedGame.month}
          </div>
        )}
      </header>

      {/* Main Content Area — Editorial Left Alignment */}
      {!showSetup ? (
        <main className="relative z-20 flex-1 flex flex-col justify-end sm:justify-center px-6 sm:px-12 lg:px-16 pb-10 sm:pb-12">
          <div className="max-w-md space-y-6">
            <div className="space-y-3">
              <h1 className="font-display text-6xl sm:text-7xl lg:text-[84px] font-semibold tracking-tight text-white leading-[0.95] drop-shadow-[0_10px_40px_rgba(0,0,0,0.65)]">
                Nhịp Đời
              </h1>
              <p className="text-sm sm:text-base text-stone-200/90 leading-relaxed max-w-sm">
                Xây dựng sự nghiệp, chọn không gian sống, đồng hành cùng người thương và tận hưởng
                trọn vẹn từng đêm đáng nhớ.
              </p>
            </div>

            <div className="w-full max-w-[300px] space-y-2.5 pt-1">
              {savedGame && !savedGame.gameOver && (
                <button
                  type="button"
                  onClick={onContinue}
                  className="game-btn w-full h-12 px-6 rounded-full bg-[#f5efe2] hover:bg-white text-stone-950 font-bold text-sm flex items-center justify-center gap-2 shadow-[0_16px_44px_rgba(245,239,226,0.22)] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    Tiếp tục · {savedGame.name} ({savedGame.age}t)
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowSetup(true)}
                className={`game-btn w-full h-12 px-6 rounded-full font-bold text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  savedGame && !savedGame.gameOver
                    ? 'bg-white/[0.1] hover:bg-white/[0.17] border border-white/18 text-white backdrop-blur-2xl'
                    : 'bg-[#f5efe2] hover:bg-white text-stone-950 shadow-[0_16px_44px_rgba(245,239,226,0.22)]'
                }`}
              >
                <span>
                  {savedGame && !savedGame.gameOver ? 'Bắt đầu cuộc đời mới' : 'Bắt đầu hành trình'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              {savedGame && !savedGame.gameOver && (
                <div className="text-[11.5px] text-stone-300/80 pl-1">
                  {getLifeChapter(savedGame)} · Tháng {savedGame.month}
                </div>
              )}
            </div>
          </div>
        </main>
      ) : (
        <main className="relative z-20 flex-1 flex items-center justify-center lg:justify-start px-5 sm:px-12 lg:px-16 pb-8">
          <div className="anim-modal w-full max-w-md rounded-[30px] bg-[#0e1118]/86 backdrop-blur-3xl border border-white/[0.14] p-6 shadow-[0_32px_96px_rgba(0,0,0,0.82)] space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-22 rounded-2xl bg-gradient-to-b from-white/[0.09] to-black/35 border border-white/15 flex items-end justify-center overflow-hidden pt-1 shrink-0">
                <ChromaSprite
                  src={ASSETS.spriteHeroCharisma}
                  alt="Nhân vật chính"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <label
                  htmlFor="game-hero-name"
                  className="block text-[11px] font-medium text-stone-400"
                >
                  Tên nhân vật
                </label>
                <input
                  id="game-hero-name"
                  type="text"
                  value={name}
                  maxLength={22}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/12 text-sm font-semibold text-white focus:outline-none focus:border-amber-200/70"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-medium text-stone-400">Xuất phát điểm</div>
              {ORIGINS.map((item) => {
                const active = origin === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOrigin(item.id)}
                    className={`game-btn w-full text-left px-4 py-3 rounded-2xl border cursor-pointer ${
                      active
                        ? 'bg-white/[0.11] border-amber-200/60 text-white'
                        : 'bg-white/[0.025] hover:bg-white/[0.06] border-white/8 text-stone-300'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{item.title}</span>
                      <span className="text-xs font-medium text-amber-200/90 tabular-nums">
                        {item.ageLabel}
                      </span>
                    </div>
                    <div className="text-xs text-stone-400 mt-0.5 leading-snug">
                      {item.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowSetup(false)}
                className="game-btn h-11 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-xs font-semibold text-stone-200 cursor-pointer"
              >
                Quay lại
              </button>
              <button
                type="button"
                onClick={() => onStartNew(name, origin)}
                className="game-btn col-span-2 h-11 rounded-full bg-[#f5efe2] hover:bg-white text-stone-950 text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Bắt đầu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Minimal bottom breathing footer */}
      <div className="relative z-20 px-6 sm:px-12 lg:px-16 pb-5 hidden sm:flex items-center justify-between text-[11px] text-stone-400/75 pointer-events-none">
        <span>Tự động lưu tiến trình trên thiết bị</span>
        <span>Hòa nhịp cùng âm nhạc Lo-Fi khi bắt đầu</span>
      </div>
    </div>
  );
}
