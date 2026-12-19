import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronRight, Inbox, Lightbulb, Trash2 } from 'lucide-react';
import type {
  IncomingMessageChoice,
  LifeEventChoice,
  PhoneInboxItem,
} from '../types/game';
import { GameModalShell } from './GameModalShell';

interface MessagesDrawerProps {
  items: PhoneInboxItem[];
  initialSelectedId?: string | null;
  onClose: () => void;
  onChooseEvent: (itemId: string, choice: LifeEventChoice) => void;
  onChooseMessage: (itemId: string, choice: IncomingMessageChoice) => void;
  onDismissItem: (itemId: string) => void;
  onClearAll: () => void;
}

export function MessagesDrawer({
  items,
  initialSelectedId = null,
  onClose,
  onChooseEvent,
  onChooseMessage,
  onDismissItem,
  onClearAll,
}: MessagesDrawerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (initialSelectedId && items.some((i) => i.id === initialSelectedId)) {
      return initialSelectedId;
    }
    return null;
  });

  // If the selected message was handled or removed, return smoothly to the inbox list
  useEffect(() => {
    if (selectedId && !items.some((i) => i.id === selectedId)) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  const activeItem = selectedId ? items.find((i) => i.id === selectedId) || null : null;

  const accentText = (accent: PhoneInboxItem['accent']) =>
    accent === 'rose'
      ? 'text-rose-300'
      : accent === 'emerald'
        ? 'text-emerald-300'
        : accent === 'sky'
          ? 'text-sky-300'
          : 'text-amber-200';

  return (
    <GameModalShell
      title={activeItem ? activeItem.sender : 'Tin nhắn'}
      subtitle={
        activeItem
          ? `${activeItem.tag} · ${activeItem.receivedLabel}`
          : items.length > 0
            ? `${items.length} tin nhắn đang chờ bạn xem`
            : 'Mọi tình huống & tin nhắn đều được lưu gọn tại đây'
      }
      onClose={onClose}
      headerAction={
        activeItem ? (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="game-btn h-8 px-3 rounded-full bg-white/[0.07] hover:bg-white/[0.15] border border-white/12 text-xs font-semibold text-stone-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Hộp thư</span>
          </button>
        ) : items.length > 1 ? (
          <button
            type="button"
            onClick={onClearAll}
            className="game-btn h-8 px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] font-semibold text-stone-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3 h-3" />
            <span>Xóa hết</span>
          </button>
        ) : undefined
      }
    >
      {activeItem ? (
        <div className="space-y-4">
          {activeItem.banner ? (
            <div className="relative h-44 sm:h-48 w-full rounded-2xl overflow-hidden border border-white/10">
              <img
                src={activeItem.banner}
                alt={activeItem.title}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e1118] via-[#0e1118]/35 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4">
                <div className={`text-[11px] font-semibold ${accentText(activeItem.accent)}`}>
                  {activeItem.tag} · {activeItem.receivedLabel}
                </div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-white leading-snug mt-0.5">
                  {activeItem.title}
                </h3>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3.5 pb-1">
              <img
                src={activeItem.avatar}
                alt={activeItem.sender}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover object-top border border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-base font-bold text-white truncate">{activeItem.sender}</div>
                <div className={`text-xs font-medium ${accentText(activeItem.accent)}`}>
                  {activeItem.tag} · {activeItem.receivedLabel}
                </div>
              </div>
            </div>
          )}

          {/* Chat Message Bubble */}
          <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 text-sm text-stone-100 leading-relaxed">
            {activeItem.kind === 'message' ? `“${activeItem.body}”` : activeItem.body}
          </div>

          {activeItem.lessonHint && (
            <div className="rounded-2xl bg-amber-300/[0.06] border border-amber-200/18 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-100/90 leading-relaxed">
              <Lightbulb className="w-4 h-4 text-amber-200 shrink-0 mt-0.5" />
              <span>{activeItem.lessonHint}</span>
            </div>
          )}

          {/* Decision / Reply Options */}
          <div className="space-y-2.5 pt-1">
            {activeItem.kind === 'event' && activeItem.event
              ? activeItem.event.choices.map((choice, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={choice.disabled}
                    onClick={() => onChooseEvent(activeItem.id, choice)}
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
                ))
              : activeItem.message?.choices.map((choice, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={choice.disabled}
                    onClick={() => onChooseMessage(activeItem.id, choice)}
                    className={`game-btn w-full text-left px-4 py-3.5 rounded-2xl border transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      choice.tone === 'primary'
                        ? 'bg-[#f5efe2] hover:bg-white border-white/30 text-stone-950 shadow-lg'
                        : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-stone-100'
                    }`}
                  >
                    <div className="text-sm font-bold">{choice.label}</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        choice.tone === 'primary' ? 'text-stone-700' : 'text-stone-300'
                      }`}
                    >
                      {choice.sublabel}
                    </div>
                  </button>
                ))}

            <button
              type="button"
              onClick={() => onDismissItem(activeItem.id)}
              className="game-btn w-full py-2.5 rounded-2xl text-xs font-semibold text-stone-400 hover:text-stone-200 hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              Bỏ qua tin nhắn này
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-stone-400">
            <Inbox className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-xs">
            <div className="text-sm font-semibold text-stone-100">Hộp thư đang yên tĩnh</div>
            <p className="text-xs text-stone-400 leading-relaxed">
              Khi có tin nhắn từ người thương, bố mẹ, bạn bè hoặc cơ hội mới, chúng sẽ nằm gọn tại
              đây để bạn chủ động xem mà không làm gián đoạn màn hình chính.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.08] -mx-1">
          {items.map((item) => (
            <div key={item.id} className="py-2 first:pt-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="game-btn flex-1 min-w-0 flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-white/[0.06] text-left cursor-pointer transition-colors"
                >
                  <img
                    src={item.avatar}
                    alt={item.sender}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover object-top border border-white/15 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-white truncate">{item.sender}</span>
                      <span className="text-[11px] text-stone-400 shrink-0 tabular-nums">
                        {item.receivedLabel}
                      </span>
                    </div>
                    <div className={`text-[11px] font-medium mt-0.5 truncate ${accentText(item.accent)}`}>
                      {item.tag}
                    </div>
                    <p className="text-xs text-stone-300/95 line-clamp-2 mt-0.5 leading-snug">
                      {item.preview}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-500 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => onDismissItem(item.id)}
                  aria-label="Xóa tin nhắn"
                  title="Bỏ qua"
                  className="w-8 h-8 rounded-full hover:bg-white/[0.09] flex items-center justify-center text-stone-500 hover:text-stone-200 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </GameModalShell>
  );
}
