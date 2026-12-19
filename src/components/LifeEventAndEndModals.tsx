import { Lightbulb, RotateCcw } from 'lucide-react';
import { ASSETS } from '../data/catalogs';
import type { GameState, LifeEvent, LifeEventChoice } from '../types/game';
import { calcNetWorth, formatMoney, getEndGameTitle } from '../utils/engine';

export function LifeEventModal({
  event,
  onChoose,
}: {
  event: LifeEvent;
  onChoose: (choice: LifeEventChoice) => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/72 backdrop-blur-xl">
      <div className="anim-modal w-full max-w-lg max-h-[92dvh] flex flex-col rounded-[28px] overflow-hidden bg-[#12151d]/96 border border-white/14 shadow-[0_32px_100px_rgba(0,0,0,0.85)]">
        <div className="relative h-48 sm:h-52 w-full shrink-0">
          <img
            src={event.banner}
            alt={event.title}
            decoding="async"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12151d] via-[#12151d]/35 to-transparent" />
          <div className="absolute bottom-3.5 left-5 right-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200/90">
              {event.category}
            </div>
            <h3 className="font-display text-xl md:text-2xl font-semibold text-white leading-snug mt-0.5">
              {event.title}
            </h3>
          </div>
        </div>

        <div className="p-5 md:p-6 pt-3 space-y-4 overflow-y-auto thin-scroll">
          <p className="text-sm text-stone-200 leading-relaxed">{event.desc}</p>

          <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-100/90">
            <Lightbulb className="w-4 h-4 text-amber-200 shrink-0 mt-0.5" />
            <span>{event.lessonHint}</span>
          </div>

          <div className="space-y-2.5 pt-1">
            {event.choices.map((choice, idx) => (
              <button
                key={idx}
                type="button"
                disabled={choice.disabled}
                onClick={() => onChoose(choice)}
                className={`game-btn w-full text-left px-4 py-3.5 rounded-2xl border transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  choice.tone === 'primary'
                    ? 'bg-[#f5efe2] hover:bg-white border-white/30 text-stone-950 shadow-lg'
                    : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-stone-100'
                }`}
              >
                <div className="text-sm font-bold">{choice.label}</div>
                {choice.sublabel && (
                  <div
                    className={`text-xs mt-0.5 ${
                      choice.tone === 'primary' ? 'text-stone-700' : 'text-stone-300'
                    }`}
                  >
                    {choice.sublabel}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EndGameModal({
  state,
  onRestart,
}: {
  state: GameState;
  onRestart: () => void;
}) {
  const nw = calcNetWorth(state);
  const title = getEndGameTitle(state);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/78 backdrop-blur-xl">
      <div className="anim-modal w-full max-w-lg max-h-[92dvh] flex flex-col rounded-[28px] overflow-hidden bg-[#12151d]/96 border border-white/14 shadow-[0_32px_100px_rgba(0,0,0,0.85)]">
        <div className="relative h-44 w-full shrink-0">
          <img
            src={ASSETS.bgLuxury}
            alt="Tổng kết cuộc đời"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12151d] via-[#12151d]/45 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-center gap-4">
            <img
              src={ASSETS.charHero}
              alt={state.name}
              decoding="async"
              className="w-16 h-16 rounded-2xl object-cover object-top border border-amber-200/50 shadow-lg shrink-0"
            />
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200/90">
                Tổng kết hành trình · {state.name}
              </div>
              <h3 className="font-display text-2xl font-semibold text-white leading-tight mt-0.5">
                {title}
              </h3>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto thin-scroll">
          <p className="text-sm text-stone-200 leading-relaxed">{state.endReason}</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/[0.04] border border-white/8 p-3.5 text-center">
              <div className="text-xs text-stone-400">Tổng tài sản ròng</div>
              <div className="text-lg font-bold font-mono-num text-amber-200 mt-0.5">
                {formatMoney(nw)}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/8 p-3.5 text-center">
              <div className="text-xs text-stone-400">Tuổi thọ</div>
              <div className="text-lg font-bold text-white mt-0.5 tabular-nums">
                {state.age} tuổi
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/8 p-3.5 text-center">
              <div className="text-xs text-stone-400">Hạnh phúc</div>
              <div className="text-lg font-bold text-emerald-300 mt-0.5 tabular-nums">
                {state.happy}/100
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/8 p-3.5 text-center">
              <div className="text-xs text-stone-400">Danh tiếng</div>
              <div className="text-lg font-bold text-violet-300 mt-0.5 tabular-nums">
                {state.rep}/100
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRestart}
            className="game-btn w-full h-12 px-5 rounded-full bg-[#f5efe2] hover:bg-white text-stone-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Bắt đầu một cuộc đời mới</span>
          </button>
        </div>
      </div>
    </div>
  );
}
