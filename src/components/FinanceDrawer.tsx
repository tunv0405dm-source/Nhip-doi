import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BookOpenCheck,
  CheckCircle2,
  Landmark,
  LineChart,
  ShieldAlert,
  Store,
  TrendingUp,
} from 'lucide-react';
import { ASSETS, BIZ_INVESTMENTS } from '../data/catalogs';
import type { BizId, GameState, MarketAssetKey } from '../types/game';
import {
  calcMonthlySummary,
  calcNetWorth,
  calcPortfolioValue,
  formatMoney,
  getCycle,
  getFinancialInsights,
  getHouse,
} from '../utils/engine';
import { HERO_OUTFIT_SPRITES } from '../utils/presentation';
import { ChromaSprite } from './ChromaSprite';
import { GameModalShell } from './GameModalShell';

interface FinanceDrawerProps {
  state: GameState;
  onClose: () => void;
  onBuyBiz: (bizId: BizId) => void;
  onSellBiz: (bizId: BizId) => void;
  onSavingsAction: (act: 'in20' | 'in100' | 'outall') => void;
  onBuyAsset: (key: MarketAssetKey, qty: number) => void;
  onSellAsset: (key: MarketAssetKey, qty: number) => void;
  onSellAllAsset: (key: MarketAssetKey) => void;
  onLoanAction: (act: 'borrow100' | 'repay100' | 'repayall') => void;
}

type FinanceTab = 'overview' | 'biz' | 'market';

export function FinanceDrawer({
  state,
  onClose,
  onBuyBiz,
  onSellBiz,
  onSavingsAction,
  onBuyAsset,
  onSellAsset,
  onSellAllAsset,
  onLoanAction,
}: FinanceDrawerProps) {
  const [tab, setTab] = useState<FinanceTab>('overview');
  const chartRef = useRef<HTMLCanvasElement | null>(null);

  const sum = calcMonthlySummary(state);
  const netWorth = calcNetWorth(state);
  const portfolioVal = calcPortfolioValue(state);
  const cycle = getCycle(state);
  const insights = getFinancialInsights(state);
  const freedomPct =
    sum.totalExpense > 0 ? Math.min(999, Math.round((sum.passive / sum.totalExpense) * 100)) : 0;

  useEffect(() => {
    if (tab !== 'overview') return;
    const canvas = chartRef.current;
    if (!canvas) return;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 520;
      const h = canvas.clientHeight || 160;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const pts = state.history.length > 1 ? state.history : [state.history[0], state.history[0]];
      const vals = pts.map((p) => p.netWorth);
      const minV = Math.min(0, ...vals);
      const maxV = Math.max(50, ...vals);
      const range = maxV - minV || 1;

      const padL = 10;
      const padR = 10;
      const padT = 16;
      const padB = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      // Subtle horizontal grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 3; i += 1) {
        const y = padT + (plotH * i) / 3;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
      }

      const coords = pts.map((p, idx) => ({
        x: padL + (plotW * idx) / Math.max(1, pts.length - 1),
        y: padT + plotH - ((p.netWorth - minV) / range) * plotH,
      }));

      // Area fill
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, 'rgba(229, 169, 59, 0.34)');
      grad.addColorStop(1, 'rgba(229, 169, 59, 0.01)');

      ctx.beginPath();
      ctx.moveTo(coords[0].x, padT + plotH);
      coords.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineTo(coords[coords.length - 1].x, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Line stroke
      ctx.beginPath();
      coords.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = '#f5c056';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Latest point highlight
      const last = coords[coords.length - 1];
      ctx.beginPath();
      ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fde68a';
      ctx.fill();

      // Labels
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(214, 211, 209, 0.72)';
      ctx.textAlign = 'left';
      ctx.fillText(`Tuổi ${pts[0].age}`, padL, h - 5);
      ctx.textAlign = 'right';
      ctx.fillText(`Tuổi ${pts[pts.length - 1].age} · ${formatMoney(vals[vals.length - 1])}`, w - padR, h - 5);
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [tab, state.history]);

  const incomeRows = [
    { label: 'Lương công việc chính', val: sum.salary },
    { label: 'Thu nhập làm thêm', val: sum.sideIncome },
    { label: 'Lợi nhuận nhóm dự án', val: sum.teamIncome },
    { label: 'Lợi nhuận công ty', val: Math.max(0, sum.companyProfit) },
    { label: 'Quán xá & Cổ phần', val: sum.bizIncome },
    { label: 'Lãi tiết kiệm, Cổ tức & Cho thuê', val: sum.savingsInterest + sum.stockDividend + sum.rentIncome },
    { label: 'Thu nhập bạn đời đóng góp', val: sum.partnerIncome },
  ].filter((r) => r.val > 0.01);

  const expenseRows = [
    { label: 'Nhà ở & Sinh hoạt', val: sum.houseCost },
    { label: 'Xe cộ & Đi lại', val: sum.carCost },
    { label: 'Ăn uống hàng ngày', val: sum.foodCost },
    { label: 'Giải trí & Nghỉ ngơi', val: sum.leisureCost },
    { label: 'Phụng dưỡng Bố Mẹ', val: sum.parentCost },
    { label: 'Hẹn hò & Người thương', val: sum.partnerCost },
    { label: 'Chăm sóc thú cưng', val: sum.petCost },
    { label: 'Thói quen ngày (Gym, Cà phê)', val: sum.routineCost },
    { label: 'Lãi vay ngân hàng', val: sum.debtInterest },
    { label: 'Bù lỗ công ty', val: sum.companyLoss },
  ].filter((r) => r.val > 0.01);

  const house = getHouse(state);

  return (
    <GameModalShell
      title="Sổ Tài Chính Cá Nhân"
      subtitle="Mọi quyết định đời sống đều phản ánh vào dòng tiền và tài sản ròng tại đây"
      onClose={onClose}
      wide
    >
      {/* Apple Private Wealth Character-Anchored Hero Card */}
      <div className="relative rounded-[24px] overflow-hidden border border-white/14 bg-[#10131b]">
        <img
          src={ASSETS[house.bg]}
          alt={house.name}
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e1118]/96 via-[#0e1118]/86 to-[#0e1118]/45" />
        <div className="absolute bottom-0 right-3 hidden sm:flex items-end pointer-events-none">
          <ChromaSprite
            src={HERO_OUTFIT_SPRITES[state.outfitId] || ASSETS.spriteHeroFull}
            alt={state.name}
            className="h-36 w-auto object-contain opacity-95"
            style={{ filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.65))' }}
          />
        </div>

        <div className="relative z-10 p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 sm:pr-24">
            <div>
              <div className="text-[11px] font-medium text-amber-200/85">
                Tài sản ròng · {state.name}
              </div>
              <div className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight tabular-nums mt-0.5">
                {formatMoney(netWorth)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-stone-400">Tự do tài chính</div>
              <div
                className={`text-lg font-extrabold font-mono-num ${
                  freedomPct >= 100 ? 'text-emerald-300' : 'text-sky-300'
                }`}
              >
                {freedomPct}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 sm:pr-24">
            <div>
              <div className="text-[10.5px] text-stone-400">Tiền mặt</div>
              <div
                className={`text-sm font-bold font-mono-num mt-0.5 ${
                  state.cash < 0 ? 'text-rose-400' : 'text-white'
                }`}
              >
                {formatMoney(state.cash)}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-stone-400">Dòng tiền/th</div>
              <div
                className={`text-sm font-bold font-mono-num mt-0.5 ${
                  sum.net >= 0 ? 'text-emerald-300' : 'text-rose-400'
                }`}
              >
                {sum.net >= 0 ? '+' : ''}
                {formatMoney(sum.net)}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-stone-400">Thụ động/th</div>
              <div className="text-sm font-bold font-mono-num text-amber-200 mt-0.5">
                {formatMoney(sum.passive)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vault Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/[0.05] border border-white/10">
        {(
          [
            { id: 'overview', label: 'Dòng tiền & Bài học', icon: <LineChart className="w-3.5 h-3.5" /> },
            { id: 'biz', label: 'Quán & Cổ phần', icon: <Store className="w-3.5 h-3.5" /> },
            { id: 'market', label: 'Thị trường & Bank', icon: <Landmark className="w-3.5 h-3.5" /> },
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

      {/* TAB 1: OVERVIEW, CASHFLOW & PERSONAL FINANCE EDUCATION */}
      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Economic Cycle Strip */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/8 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                Bối cảnh vĩ mô hiện tại
              </div>
              <div className={`text-sm font-bold mt-0.5 ${cycle.color}`}>{cycle.label}</div>
            </div>
            <div className="text-xs text-stone-300 max-w-xs sm:text-right">{cycle.shortNote}</div>
          </div>

          {/* Personal Finance Coaching Insights */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <BookOpenCheck className="w-4 h-4" />
              <span>Góc nhìn Giáo dục Tài chính Cá nhân</span>
            </h3>
            <div className="space-y-2.5">
              {insights.map((ins) => {
                const style =
                  ins.level === 'alert'
                    ? 'bg-rose-500/10 border-rose-400/35'
                    : ins.level === 'caution'
                      ? 'bg-amber-400/10 border-amber-300/35'
                      : 'bg-emerald-500/10 border-emerald-400/35';
                const Icon =
                  ins.level === 'alert'
                    ? ShieldAlert
                    : ins.level === 'caution'
                      ? AlertTriangle
                      : CheckCircle2;
                const iconColor =
                  ins.level === 'alert'
                    ? 'text-rose-300'
                    : ins.level === 'caution'
                      ? 'text-amber-300'
                      : 'text-emerald-300';
                return (
                  <div key={ins.id} className={`rounded-2xl border p-3.5 space-y-1.5 ${style}`}>
                    <div className="flex items-start gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
                      <div className="space-y-1">
                        <div className="text-xs md:text-sm font-bold text-white">{ins.title}</div>
                        <p className="text-xs text-stone-200/90 leading-relaxed">{ins.body}</p>
                        <div className="text-[11px] font-semibold text-stone-300/90 pt-0.5">
                          {ins.principle}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Net Worth Growth Chart */}
          <section className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-300" />
                <span>Đường cong Tài sản Ròng theo thời gian</span>
              </h3>
              <span className="text-xs font-mono-num font-bold text-amber-300">
                Danh mục đầu tư: {formatMoney(portfolioVal + state.savings)}
              </span>
            </div>
            <div className="h-40 w-full">
              <canvas ref={chartRef} className="w-full h-full block" />
            </div>
          </section>

          {/* Monthly Cashflow Ledger (Income vs Expenses) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-white/8">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Thu nhập tháng
                </span>
                <span className="text-sm font-bold font-mono-num text-emerald-300">
                  +{formatMoney(sum.totalIncome)}
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                {incomeRows.length === 0 ? (
                  <div className="text-stone-400">Chưa có nguồn thu nhập.</div>
                ) : (
                  incomeRows.map((row) => (
                    <div key={row.label} className="flex justify-between gap-2">
                      <span className="text-stone-300 truncate">{row.label}</span>
                      <span className="font-mono-num font-semibold text-white shrink-0">
                        +{formatMoney(row.val)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-white/8">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1">
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  Chi tiêu tháng
                </span>
                <span className="text-sm font-bold font-mono-num text-rose-300">
                  -{formatMoney(sum.totalExpense)}
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                {expenseRows.map((row) => (
                  <div key={row.label} className="flex justify-between gap-2">
                    <span className="text-stone-300 truncate">{row.label}</span>
                    <span className="font-mono-num font-semibold text-stone-100 shrink-0">
                      -{formatMoney(row.val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REAL-WORLD BUSINESS & EQUITY INVESTMENTS */}
      {tab === 'biz' && (
        <div className="space-y-3.5">
          <p className="text-xs text-stone-300 leading-relaxed">
            Xây dựng các điểm kinh doanh tạo dòng tiền đều hàng tháng giúp bạn tiến gần tới tự do tài
            chính mà không phải đánh đổi toàn bộ năng lượng cá nhân.
          </p>

          {BIZ_INVESTMENTS.map((biz) => {
            const count = state.bizOwned[biz.id] || 0;
            const sellVal = Math.round(biz.cost * 0.85);
            const paybackMonths = Math.round(biz.cost / biz.monthlyNet);
            return (
              <div
                key={biz.id}
                className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white">{biz.name}</div>
                    <p className="text-xs text-stone-400 mt-0.5 leading-relaxed">{biz.desc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-stone-400">Đang sở hữu</div>
                    <div className="text-base font-bold font-mono-num text-amber-300">{count}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/6">
                  <div className="text-xs text-stone-300 font-mono-num">
                    Vốn {formatMoney(biz.cost)} · Dòng tiền +{formatMoney(biz.monthlyNet)}/th · Hoàn vốn ~{paybackMonths} tháng
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={state.cash < biz.cost}
                      onClick={() => onBuyBiz(biz.id)}
                      className="game-btn px-4 py-1.5 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                    >
                      Đầu tư
                    </button>
                    <button
                      type="button"
                      disabled={count <= 0}
                      onClick={() => onSellBiz(biz.id)}
                      className="game-btn px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-35 text-stone-200 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
                    >
                      Sang nhượng ({formatMoney(sellVal)})
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: SAVINGS, MARKET ASSETS & BANK LOANS */}
      {tab === 'market' && (
        <div className="space-y-4">
          {/* Savings */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-white">Sổ tiết kiệm ngân hàng (6%/năm)</div>
                <div className="text-xs text-stone-400 mt-0.5">
                  Kênh giữ quỹ dự phòng an toàn, nhận lãi đều mỗi tháng · Chu kỳ:{' '}
                  <span className={cycle.color}>{cycle.label}</span>
                </div>
              </div>
              <div className="text-base font-bold font-mono-num text-emerald-300 shrink-0">
                {formatMoney(state.savings)}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={state.cash < 20}
                onClick={() => onSavingsAction('in20')}
                className="game-btn py-2 rounded-full bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/25 disabled:opacity-35 text-emerald-200 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
              >
                Gửi 20 tr
              </button>
              <button
                type="button"
                disabled={state.cash < 100}
                onClick={() => onSavingsAction('in100')}
                className="game-btn py-2 rounded-full bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/25 disabled:opacity-35 text-emerald-200 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
              >
                Gửi 100 tr
              </button>
              <button
                type="button"
                disabled={state.savings <= 0}
                onClick={() => onSavingsAction('outall')}
                className="game-btn py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-35 text-stone-100 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
              >
                Rút hết sổ
              </button>
            </div>
          </div>

          {/* Market Assets */}
          <div className="space-y-3">
            {(Object.entries(state.market) as [MarketAssetKey, GameState['market'][MarketAssetKey]][]).map(
              ([key, asset]) => {
                const diffPct = asset.prev ? ((asset.price - asset.prev) / asset.prev) * 100 : 0;
                const totalVal = asset.units * asset.price;
                const pnlPct =
                  asset.units > 0 && asset.avgCost > 0
                    ? ((asset.price - asset.avgCost) / asset.avgCost) * 100
                    : 0;
                const step = key === 'stock' ? 5 : 1;

                return (
                  <div
                    key={key}
                    className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-white">{asset.name}</div>
                        <div className="text-xs text-stone-300 mt-0.5 font-mono-num">
                          Giá hiện tại:{' '}
                          <span className="font-bold text-white">{formatMoney(asset.price)}</span>
                          <span
                            className={`ml-2 font-bold ${
                              diffPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {diffPct >= 0 ? '▲' : '▼'} {Math.abs(diffPct).toFixed(1)}%
                          </span>
                        </div>
                        {key === 're' && (
                          <div className="text-[11px] text-emerald-300/90 mt-0.5">
                            Cho thuê tạo dòng tiền thụ động +{formatMoney(asset.rentYield || 8.5)}/tháng mỗi căn
                          </div>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold font-mono-num text-sky-300">
                          {formatMoney(totalVal)}
                        </div>
                        <div
                          className={`text-[11px] font-mono-num ${
                            pnlPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {asset.units > 0
                            ? `${asset.units} đv (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(1)}%)`
                            : 'Chưa nắm giữ'}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={state.cash < asset.price * step}
                        onClick={() => onBuyAsset(key, step)}
                        className="game-btn py-2 rounded-full bg-[#f5efe2] hover:bg-white disabled:opacity-35 text-stone-950 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                      >
                        Mua {step}
                      </button>
                      <button
                        type="button"
                        disabled={asset.units < step}
                        onClick={() => onSellAsset(key, step)}
                        className="game-btn py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] disabled:opacity-35 text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                      >
                        Bán {step}
                      </button>
                      <button
                        type="button"
                        disabled={asset.units <= 0}
                        onClick={() => onSellAllAsset(key)}
                        className="game-btn py-2 rounded-full bg-rose-500/18 hover:bg-rose-500/28 border border-rose-400/25 disabled:opacity-35 text-rose-200 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                      >
                        Chốt hết
                      </button>
                    </div>
                  </div>
                );
              },
            )}
          </div>

          {/* Bank Loans */}
          <div className="rounded-2xl bg-white/[0.03] border border-rose-400/25 p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-white">Vay ngân hàng (Lãi suất 10.5%/năm)</div>
                <div className="text-xs text-stone-400 mt-0.5">
                  Đòn bẩy chỉ nên dùng khi dòng tiền kinh doanh sinh lời cao hơn lãi vay
                </div>
              </div>
              <div
                className={`text-base font-bold font-mono-num shrink-0 ${
                  state.debt > 0 ? 'text-rose-400' : 'text-stone-300'
                }`}
              >
                {formatMoney(state.debt)}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onLoanAction('borrow100')}
                className="game-btn py-2 rounded-full bg-amber-400/18 hover:bg-amber-400/28 border border-amber-300/25 text-amber-200 text-xs font-bold cursor-pointer"
              >
                Vay 100 tr
              </button>
              <button
                type="button"
                disabled={state.debt <= 0 || state.cash < Math.min(100, state.debt)}
                onClick={() => onLoanAction('repay100')}
                className="game-btn py-2 rounded-full bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/25 disabled:opacity-35 text-emerald-200 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
              >
                Trả 100 tr
              </button>
              <button
                type="button"
                disabled={state.debt <= 0 || state.cash < state.debt}
                onClick={() => onLoanAction('repayall')}
                className="game-btn py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] disabled:opacity-35 text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
              >
                Trả hết nợ
              </button>
            </div>
          </div>
        </div>
      )}
    </GameModalShell>
  );
}
