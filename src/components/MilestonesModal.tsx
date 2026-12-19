import { Check, Lock, Trophy } from 'lucide-react';
import { MILESTONES } from '../data/milestones';
import type { GameState } from '../types/game';
import { calcMonthlySummary, calcNetWorth, formatMoney } from '../utils/engine';
import { GameModalShell } from './GameModalShell';

interface MilestonesModalProps {
  state: GameState;
  onClose: () => void;
}

export function MilestonesModal({ state, onClose }: MilestonesModalProps) {
  const unlocked = state.unlockedMilestones || [];
  const summary = calcMonthlySummary(state);
  const netWorth = calcNetWorth(state);
  const freedomPct =
    summary.totalExpense > 0
      ? Math.min(100, Math.round((summary.passive / summary.totalExpense) * 100))
      : 0;

  return (
    <GameModalShell
      title="Cột mốc Cuộc đời"
      subtitle="Hành trình chinh phục 12 dấu ấn từ tuổi trẻ tự lập đến Tự do Tài chính"
      onClose={onClose}
      wide
    >
      {/* Financial Freedom & Progress Overview */}
      <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-stone-400">Tiến trình Tự do Tài chính</div>
            <div className="text-lg font-bold text-white tabular-nums mt-0.5">
              {freedomPct}%{' '}
              <span className="text-xs font-normal text-stone-400">
                (Thụ động {formatMoney(summary.passive)} / Chi {formatMoney(summary.totalExpense)})
              </span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-stone-400">Đã đạt</div>
            <div className="text-lg font-bold text-amber-200 tabular-nums">
              {unlocked.length} / {MILESTONES.length}
            </div>
          </div>
        </div>

        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300 transition-all duration-500"
            style={{ width: `${Math.max(3, freedomPct)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-400 tabular-nums">
          <span>Tài sản ròng hiện tại: {formatMoney(netWorth)}</span>
          <span>
            {freedomPct >= 100
              ? 'Đã đạt Tự do Tài chính!'
              : 'Đầu tư & kinh doanh để dòng tiền thụ động vượt chi phí sống'}
          </span>
        </div>
      </div>

      {/* 12 Iconic Milestones Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MILESTONES.map((m) => {
          const done = unlocked.includes(m.id);
          return (
            <div
              key={m.id}
              className={`rounded-2xl border p-4 flex items-start gap-3 transition-colors ${
                done
                  ? 'bg-amber-300/[0.09] border-amber-200/40'
                  : 'bg-white/[0.025] border-white/8 opacity-80'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  done
                    ? 'bg-amber-300/25 text-amber-200'
                    : 'bg-white/[0.06] text-stone-500'
                }`}
              >
                {done ? <Trophy className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white truncate">{m.title}</span>
                  {done && <Check className="w-4 h-4 text-emerald-300 shrink-0" />}
                </div>
                <p className="text-xs text-stone-400 mt-0.5 leading-snug">{m.subtitle}</p>
                <div
                  className={`text-[11px] font-medium mt-1.5 ${
                    done ? 'text-amber-200' : 'text-stone-500'
                  }`}
                >
                  Thưởng: {m.rewardText}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </GameModalShell>
  );
}
