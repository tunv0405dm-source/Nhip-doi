import { useEffect } from 'react';
import { X } from 'lucide-react';

interface GameModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  wide?: boolean;
  centered?: boolean;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function GameModalShell({
  title,
  subtitle,
  onClose,
  wide = false,
  centered = false,
  headerAction,
  children,
}: GameModalShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 flex p-2.5 sm:p-4 lg:p-5 transition-colors duration-300 ${
        centered
          ? 'items-center justify-center bg-black/62 backdrop-blur-xl'
          : 'items-end sm:items-center justify-center lg:justify-end bg-black/48 lg:bg-gradient-to-r lg:from-transparent lg:via-black/18 lg:to-black/58 backdrop-blur-[3px] lg:backdrop-blur-none'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`${
          centered ? 'anim-modal' : 'anim-sheet'
        } relative w-full ${
          centered
            ? wide
              ? 'max-w-2xl'
              : 'max-w-lg'
            : wide
              ? 'max-w-2xl lg:max-w-[560px] xl:max-w-[610px]'
              : 'max-w-lg lg:max-w-[490px] xl:max-w-[520px]'
        } ${
          centered ? 'max-h-[88dvh]' : 'max-h-[84dvh] lg:h-[calc(100dvh-2.5rem)] lg:max-h-none'
        } rounded-[28px] bg-[#0e1118]/86 backdrop-blur-3xl border border-white/[0.13] shadow-[0_32px_100px_rgba(0,0,0,0.78)] flex flex-col overflow-hidden`}
      >
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#faf7f0] leading-tight truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12px] text-stone-400 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="game-btn w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.16] border border-white/[0.11] flex items-center justify-center text-stone-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll px-5 sm:px-6 py-5 space-y-5">
          {children}
        </div>
      </div>
    </div>
  );
}
