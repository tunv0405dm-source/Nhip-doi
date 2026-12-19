import { BookOpen, Music, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { GameState } from '../types/game';
import { GameModalShell } from './GameModalShell';

export function JournalDrawer({
  state,
  onClose,
}: {
  state: GameState;
  onClose: () => void;
}) {
  return (
    <GameModalShell
      title="Nhật ký cuộc đời"
      subtitle={`Những dấu mốc đáng nhớ của ${state.name} qua từng tháng năm`}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {state.logs.map((entry) => {
          const accent =
            entry.tone === 'emerald'
              ? 'text-emerald-300'
              : entry.tone === 'amber'
                ? 'text-amber-300'
                : entry.tone === 'rose'
                  ? 'text-rose-300'
                  : entry.tone === 'sky'
                    ? 'text-sky-300'
                    : 'text-stone-300';
          return (
            <div
              key={entry.id}
              className="rounded-2xl bg-white/[0.03] border border-white/8 p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className={`font-bold uppercase tracking-wider ${accent}`}>{entry.tag}</span>
                <span className="text-stone-400 tabular-nums">
                  Tuổi {entry.age} · Tháng {entry.month}
                </span>
              </div>
              <p className="text-xs md:text-sm text-stone-100 leading-relaxed">{entry.text}</p>
            </div>
          );
        })}
      </div>
    </GameModalShell>
  );
}

export function SettingsDrawer({
  soundOn,
  musicOn,
  onToggleSound,
  onToggleMusic,
  onClose,
  onResetLife,
}: {
  soundOn: boolean;
  musicOn: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onClose: () => void;
  onResetLife: () => void;
}) {
  return (
    <GameModalShell
      title="Tùy chọn & Cẩm nang"
      subtitle="Cách chơi Nhịp Đời để sống trọn vẹn và vững vàng tài chính"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Audio & Ambient Lo-Fi Controls */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`game-btn p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
              musicOn
                ? 'bg-amber-300/14 border-amber-200/35 text-amber-100'
                : 'bg-white/[0.04] border-white/10 text-stone-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <Music className="w-4 h-4" />
              <span className="text-[11px] font-bold">{musicOn ? 'Đang bật' : 'Đã tắt'}</span>
            </div>
            <div className="text-xs font-semibold text-white mt-2">Nhạc nền Lo-Fi</div>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`game-btn p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
              soundOn
                ? 'bg-emerald-400/12 border-emerald-300/30 text-emerald-100'
                : 'bg-white/[0.04] border-white/10 text-stone-300'
            }`}
          >
            <div className="flex items-center justify-between">
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="text-[11px] font-bold">{soundOn ? 'Đang bật' : 'Đã tắt'}</span>
            </div>
            <div className="text-xs font-semibold text-white mt-2">Hiệu ứng âm thanh</div>
          </button>
        </div>

        <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-2.5 text-xs text-stone-300 leading-relaxed">
          <div className="text-sm font-semibold text-amber-200 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>Nhịp sống tự động &amp; Điện thoại ẩn</span>
          </div>
          <p>
            Thời gian tự trôi chậm rãi theo từng tháng và tự tạm dừng mỗi khi bạn mở khung tương tác.
            Mọi dòng tiền, công việc, bất động sản và bài học tài chính cá nhân được cất gọn trong nút{' '}
            <strong className="text-white">Điện thoại</strong> (hoặc phím <strong className="text-white">F</strong>).
          </p>
        </div>

        <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-2.5 text-xs text-stone-300 leading-relaxed">
          <div className="text-sm font-semibold text-emerald-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Gợi ý hành trình bền vững</span>
          </div>
          <p>
            1. Thiết lập <strong className="text-white">Nhịp 24h</strong> hợp lý giữa công việc chính, gym, tự học,
            cà phê kết nối và thời gian bên gia đình để nhân vật tự vận hành khỏe mạnh.
          </p>
          <p>
            2. Xây quỹ dự phòng 3–6 tháng trong Sổ tiết kiệm, rồi dùng tiền nhàn rỗi mở Quán nước, Quán
            cà phê, Nhóm dự án trước khi lập Công ty 1.000 nhân sự.
          </p>
          <p>
            3. Tận hưởng cuộc sống qua <strong className="text-white">Giải trí</strong> (câu cá, đánh cờ, đi bar, golf)
            và vun đắp tình cảm cùng Bố Mẹ, người thương, thú cưng &amp; bạn bè.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetLife}
          className="game-btn w-full h-11 px-4 rounded-full bg-rose-500/16 hover:bg-rose-500/24 border border-rose-400/35 text-rose-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Khởi đầu lại một cuộc đời mới</span>
        </button>
      </div>
    </GameModalShell>
  );
}
