import { MessageCircle, X } from 'lucide-react';
import type { IncomingMessage, IncomingMessageChoice } from '../types/game';

interface IncomingMessageBannerProps {
  message: IncomingMessage;
  expanded: boolean;
  onExpand: () => void;
  onDismiss: () => void;
  onChoose: (choice: IncomingMessageChoice) => void;
}

export function IncomingMessageBanner({
  message,
  expanded,
  onExpand,
  onDismiss,
  onChoose,
}: IncomingMessageBannerProps) {
  const accentRing =
    message.accent === 'rose'
      ? 'border-rose-300/40'
      : message.accent === 'amber'
        ? 'border-amber-200/40'
        : message.accent === 'emerald'
          ? 'border-emerald-300/40'
          : 'border-sky-300/40';

  const tagColor =
    message.accent === 'rose'
      ? 'text-rose-300'
      : message.accent === 'amber'
        ? 'text-amber-200'
        : message.accent === 'emerald'
          ? 'text-emerald-300'
          : 'text-sky-300';

  if (!expanded) {
    return (
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[55] w-[min(370px,calc(100vw-24px))] pointer-events-auto">
        <div
          className={`anim-toast rounded-[24px] bg-[#10131c]/92 backdrop-blur-2xl border ${accentRing} shadow-[0_20px_60px_rgba(0,0,0,0.78)] p-2.5 pr-3 flex items-center gap-3`}
        >
          <button
            type="button"
            onClick={onExpand}
            className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer focus:outline-none"
          >
            <img
              src={message.avatar}
              alt={message.sender}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover object-top border border-white/20 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-bold text-white truncate">{message.sender}</span>
                <span className="text-stone-500">·</span>
                <span className={`font-medium shrink-0 ${tagColor}`}>{message.tag}</span>
              </div>
              <p className="text-xs text-stone-200/95 truncate mt-0.5">{message.preview}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#f5efe2] text-stone-950 text-[11px] font-bold shrink-0">
              Xem
            </span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Bỏ qua tin nhắn"
            className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-stone-400 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/68 backdrop-blur-lg"
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
    >
      <div
        className={`anim-modal w-full max-w-md rounded-[28px] bg-[#10131c]/96 backdrop-blur-2xl border ${accentRing} shadow-[0_32px_90px_rgba(0,0,0,0.88)] p-5 space-y-4`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={message.avatar}
              alt={message.sender}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover object-top border border-white/20 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">{message.sender}</div>
              <div className={`text-xs font-medium inline-flex items-center gap-1 ${tagColor}`}>
                <MessageCircle className="w-3 h-3" />
                <span>{message.tag}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Đóng"
            className="game-btn w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-stone-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-white/[0.05] border border-white/8 p-4 text-sm text-stone-100 leading-relaxed">
          “{message.body}”
        </div>

        <div className="space-y-2">
          {message.choices.map((ch) => (
            <button
              key={ch.label}
              type="button"
              disabled={ch.disabled}
              onClick={() => onChoose(ch)}
              className={`game-btn w-full text-left px-4 py-3 rounded-2xl border transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                ch.tone === 'primary'
                  ? 'bg-[#f5efe2] hover:bg-white text-stone-950 border-transparent'
                  : 'bg-white/[0.05] hover:bg-white/[0.1] text-white border-white/10'
              }`}
            >
              <div className="text-xs sm:text-sm font-bold">{ch.label}</div>
              <div
                className={`text-[11px] mt-0.5 ${
                  ch.tone === 'primary' ? 'text-stone-700' : 'text-stone-400'
                }`}
              >
                {ch.sublabel}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
