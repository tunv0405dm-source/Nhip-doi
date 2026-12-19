import { useState } from 'react';
import { Award, CheckCircle2, Flame, Shield, Sparkles, TrendingUp } from 'lucide-react';
import type { GameState } from '../types/game';
import { clamp, formatMoney, getCompanyTier, getJob } from '../utils/engine';
import { GameModalShell } from './GameModalShell';

interface NegotiationOutcome {
  won: boolean;
  cashBonus: number;
  raisePct: number;
  repGain: number;
  summary: string;
}

interface NegotiationModalProps {
  state: GameState;
  onClose: () => void;
  onComplete: (outcome: NegotiationOutcome) => void;
}

interface MoveCard {
  id: string;
  title: string;
  desc: string;
  skillLabel: string;
  chance: number;
  confidenceGain: number;
  bonusBoost: number;
  raiseBoost: number;
  failPenalty: number;
}

export function NegotiationModal({ state, onClose, onComplete }: NegotiationModalProps) {
  const job = getJob(state);
  const compTier = getCompanyTier(state);
  const isBoss = Boolean(state.company && compTier);
  const baseBonus = isBoss && compTier
    ? Math.round(compTier.baseRev * 0.45)
    : Math.max(8, Math.round(job.salary * 0.9));

  const [round, setRound] = useState(1);
  const [confidence, setConfidence] = useState(52);
  const [potBonus, setPotBonus] = useState(baseBonus);
  const [potRaise, setPotRaise] = useState(isBoss ? 0 : 6);
  const [logLine, setLogLine] = useState(
    isBoss
      ? 'Đối tác lớn đang ngồi đối diện bạn để chốt giá hợp đồng chiến lược. Giữ thiện cảm trên 50% để ký thành công!'
      : `Bạn đang ngồi phòng họp riêng cùng sếp để đàm phán tăng lương vị trí ${job.title}. Chọn chiến thuật sắc sảo để tối đa hóa gói thưởng!`,
  );
  const [finished, setFinished] = useState<NegotiationOutcome | null>(null);

  const moves: MoveCard[] =
    round === 1
      ? [
          {
            id: 'kpi',
            title: 'Trình bày số liệu KPI & đóng góp thực tế',
            desc: 'Cách tiếp cận thuyết phục, ít rủi ro, dựa vào Học vấn & Tài chính.',
            skillLabel: `Tỉ lệ ${Math.round(clamp(68 + (state.skills.edu + state.skills.fin) * 0.16, 68, 95))}%`,
            chance: clamp(0.68 + (state.skills.edu + state.skills.fin) * 0.0016, 0.68, 0.95),
            confidenceGain: 18,
            bonusBoost: Math.round(baseBonus * 0.35),
            raiseBoost: isBoss ? 0 : 4,
            failPenalty: 14,
          },
          {
            id: 'vision',
            title: 'Đề xuất kế hoạch tăng trưởng quý tới',
            desc: 'Tạo ấn tượng lãnh đạo, tăng mạnh thiện cảm nhờ Marketing & Quản trị.',
            skillLabel: `Tỉ lệ ${Math.round(clamp(58 + (state.skills.mkt + state.skills.mgmt) * 0.2, 58, 92))}%`,
            chance: clamp(0.58 + (state.skills.mkt + state.skills.mgmt) * 0.002, 0.58, 0.92),
            confidenceGain: 24,
            bonusBoost: Math.round(baseBonus * 0.55),
            raiseBoost: isBoss ? 0 : 6,
            failPenalty: 20,
          },
          {
            id: 'anchor',
            title: 'Đặt neo giá cao ngay từ đầu',
            desc: 'Táo bạo — thắng lớn nếu Uy tín & Tiếng Anh tốt, nhưng dễ làm đối phương dè chừng.',
            skillLabel: `Tỉ lệ ${Math.round(clamp(44 + (state.rep + state.skills.eng) * 0.22, 44, 88))}%`,
            chance: clamp(0.44 + (state.rep + state.skills.eng) * 0.0022, 0.44, 0.88),
            confidenceGain: 15,
            bonusBoost: Math.round(baseBonus * 0.9),
            raiseBoost: isBoss ? 0 : 9,
            failPenalty: 26,
          },
        ]
      : [
          {
            id: 'winwin',
            title: 'Đề xuất cơ chế chia sẻ lợi ích Win-Win',
            desc: 'Củng cố niềm tin cực chắc để đảm bảo chốt kèo thành công.',
            skillLabel: `Tỉ lệ ${Math.round(clamp(74 + state.skills.mgmt * 0.18, 74, 96))}%`,
            chance: clamp(0.74 + state.skills.mgmt * 0.0018, 0.74, 0.96),
            confidenceGain: 18,
            bonusBoost: Math.round(baseBonus * 0.4),
            raiseBoost: isBoss ? 0 : 4,
            failPenalty: 12,
          },
          {
            id: 'outside-offer',
            title: 'Nhắc khéo đang có lời mời hấp dẫn từ đối thủ',
            desc: 'Nước cờ kịch tính đẩy thưởng lên đỉnh — rủi ro cao nếu thiện cảm thấp!',
            skillLabel: `Tỉ lệ ${Math.round(clamp(46 + (state.rep + state.skills.fin) * 0.22, 46, 88))}%`,
            chance: clamp(0.46 + (state.rep + state.skills.fin) * 0.0022, 0.46, 0.88),
            confidenceGain: 12,
            bonusBoost: Math.round(baseBonus * 1.05),
            raiseBoost: isBoss ? 0 : 10,
            failPenalty: 30,
          },
        ];

  const handlePlayMove = (move: MoveCard) => {
    const success = Math.random() < move.chance;
    const nextConf = clamp(confidence + (success ? move.confidenceGain : -move.failPenalty), 0, 100);
    const nextBonus = success ? potBonus + move.bonusBoost : Math.max(Math.round(baseBonus * 0.5), potBonus - Math.round(baseBonus * 0.2));
    const nextRaise = success ? potRaise + move.raiseBoost : Math.max(0, potRaise - 2);

    setConfidence(nextConf);
    setPotBonus(nextBonus);
    setPotRaise(nextRaise);

    if (nextConf < 28) {
      const outcome: NegotiationOutcome = {
        won: false,
        cashBonus: 0,
        raisePct: 0,
        repGain: 0,
        summary: 'Đối phương cảm thấy đề nghị quá căng và tạm hoãn thương lượng. Hẹn 6 tháng nữa quay lại sắc bén hơn!',
      };
      setFinished(outcome);
      onComplete(outcome);
      return;
    }

    if (round >= 3) {
      const won = nextConf >= 50;
      const outcome: NegotiationOutcome = won
        ? {
            won: true,
            cashBonus: nextBonus,
            raisePct: nextRaise,
            repGain: 5,
            summary: isBoss
              ? `Chốt hợp đồng ngoạn mục! Mang về ngay +${formatMoney(nextBonus)} tiền mặt và +5 Uy tín.`
              : `Đàm phán đại thắng! Nhận thưởng nóng +${formatMoney(nextBonus)} và tăng lương vĩnh viễn +${nextRaise}%!`,
          }
        : {
            won: false,
            cashBonus: Math.round(baseBonus * 0.35),
            raisePct: 0,
            repGain: 1,
            summary: `Thương lượng chưa đạt kỳ vọng, nhưng đối phương vẫn ghi nhận thiện chí với khoản khích lệ +${formatMoney(Math.round(baseBonus * 0.35))}.`,
          };
      setFinished(outcome);
      onComplete(outcome);
      return;
    }

    setLogLine(
      success
        ? `Nước đi cực chuẩn! Đối phương gật gù tán thành — thiện cảm tăng lên ${nextConf}%. Bạn có thể chốt ngay hoặc đẩy tiếp hiệp ${round + 1}!`
        : `Đối phương hơi nhíu mày (${nextConf}% thiện cảm). Hãy xoay chuyển khéo léo ở hiệp ${round + 1}!`,
    );
    setRound((r) => r + 1);
  };

  const handleCloseDealNow = () => {
    const won = confidence >= 45;
    const outcome: NegotiationOutcome = won
      ? {
          won: true,
          cashBonus: potBonus,
          raisePct: potRaise,
          repGain: 3,
          summary: isBoss
            ? `Chốt hợp đồng an toàn, thu về ngay +${formatMoney(potBonus)} tiền mặt và +3 Uy tín!`
            : `Chốt kèo thông minh! Nhận ngay +${formatMoney(potBonus)} thưởng nóng và tăng lương +${potRaise}%!`,
        }
      : {
          won: false,
          cashBonus: 0,
          raisePct: 0,
          repGain: 0,
          summary: 'Thiện cảm chưa đủ để chốt hợp đồng — hẹn dịp sau với kỹ năng vững hơn.',
        };
    setFinished(outcome);
    onComplete(outcome);
  };

  return (
    <GameModalShell
      title={isBoss ? 'Đàm phán Hợp đồng Chiến lược' : 'Đàm phán Tăng lương & Thưởng'}
      subtitle="Vận dụng kỹ năng thực chiến — biết lúc tiến công và lúc chốt lời"
      onClose={onClose}
    >
      {/* Confidence & Stakes Header */}
      <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-stone-300 font-semibold">
            {finished ? 'Kết quả thương lượng' : `Hiệp ${round} / 3 · Thiện cảm đối phương`}
          </span>
          <span
            className={`font-bold tabular-nums ${
              confidence >= 65
                ? 'text-emerald-300'
                : confidence >= 45
                  ? 'text-amber-200'
                  : 'text-rose-300'
            }`}
          >
            {confidence}%
          </span>
        </div>

        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              confidence >= 65
                ? 'bg-emerald-400'
                : confidence >= 45
                  ? 'bg-amber-300'
                  : 'bg-rose-400'
            }`}
            style={{ width: `${confidence}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-xl bg-black/30 border border-white/8 px-3 py-2">
            <div className="text-[10.5px] text-stone-400">Thưởng nóng trên bàn</div>
            <div className="text-sm font-bold text-amber-200 tabular-nums mt-0.5">
              +{formatMoney(potBonus)}
            </div>
          </div>
          <div className="rounded-xl bg-black/30 border border-white/8 px-3 py-2">
            <div className="text-[10.5px] text-stone-400">
              {isBoss ? 'Uy tín thương hiệu' : 'Tăng lương vĩnh viễn'}
            </div>
            <div className="text-sm font-bold text-emerald-300 tabular-nums mt-0.5">
              {isBoss ? '+3 đến +5 Uy tín' : `+${potRaise}% / tháng`}
            </div>
          </div>
        </div>
      </div>

      {finished ? (
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-amber-300/15 text-amber-200">
            {finished.won ? <Award className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
          </div>
          <div className="space-y-1">
            <div className="font-display text-xl font-semibold text-white">
              {finished.won ? 'Bắt tay thành công!' : 'Bài học đàm phán'}
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{finished.summary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="game-btn w-full h-11 rounded-full bg-[#f5efe2] hover:bg-white text-stone-950 text-sm font-bold cursor-pointer"
          >
            Quay lại hành trình
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-white/[0.03] border border-white/8 px-4 py-3 text-xs sm:text-[13px] text-stone-200 leading-relaxed">
            {logLine}
          </div>

          <div className="space-y-2.5">
            {moves.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handlePlayMove(m)}
                className="game-btn w-full text-left rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-amber-200/40 p-3.5 space-y-1.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white inline-flex items-center gap-1.5">
                    {m.id === 'anchor' || m.id === 'outside-offer' ? (
                      <Flame className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                    ) : (
                      <TrendingUp className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                    )}
                    <span>{m.title}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-amber-200 shrink-0 tabular-nums">
                    {m.skillLabel}
                  </span>
                </div>
                <p className="text-xs text-stone-400 leading-snug">{m.desc}</p>
              </button>
            ))}

            {round >= 2 && (
              <button
                type="button"
                onClick={handleCloseDealNow}
                className="game-btn w-full h-11 rounded-full bg-[#f5efe2] hover:bg-white text-stone-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Chốt kèo an toàn ngay (+{formatMoney(potBonus)}
                  {!isBoss && potRaise > 0 ? ` · +${potRaise}% lương` : ''})
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-200/80" />
            <span>Kỹ năng càng cao, tỉ lệ đàm phán thắng lớn càng cao</span>
          </div>
        </>
      )}
    </GameModalShell>
  );
}
