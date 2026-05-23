import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, TrendingUp, TrendingDown, Target, BarChart3, Download, FileCheck } from 'lucide-react';
import { Trade } from '../../types';
import { formatCurrency } from '../../lib/utils';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  trades: Trade[];
}

export default function ReportModal({ isOpen, onClose, trades }: ReportModalProps) {
  const stats = React.useMemo(() => {
    const closedTrades = trades.filter(t => t.status === 'closed');
    const winners = closedTrades.filter(t => (t.pnl || 0) > 0);
    const losers = closedTrades.filter(t => (t.pnl || 0) < 0);
    const grossProfit = winners.reduce((sum, t) => sum + (t.pnl || 0), 0);
    const grossLoss = Math.abs(losers.reduce((sum, t) => sum + (t.pnl || 0), 0));
    const netProfit = grossProfit - grossLoss;
    
    return {
      total: closedTrades.length,
      winRate: closedTrades.length > 0 ? (winners.length / closedTrades.length) * 100 : 0,
      profitFactor: grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0,
      netProfit,
      winners: winners.length,
      losers: losers.length,
      avgWin: winners.length > 0 ? grossProfit / winners.length : 0,
      avgLoss: losers.length > 0 ? grossLoss / losers.length : 0,
    };
  }, [trades]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-[48px] shadow-2xl border border-slate-100 dark:border-zinc-800 flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Header */}
            <div className="p-8 pb-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center">
                  <BarChart3 size={24} strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Performance Report</h2>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">Executive Summary</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-all active:scale-90"
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 pt-4 space-y-8 scrollbar-hide">
              {/* Primary Metric */}
              <div className="p-8 bg-slate-900 dark:bg-zinc-800 rounded-[40px] text-center space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Net Realized P&L</p>
                <h3 className={cn(
                  "text-5xl font-black font-mono tracking-tighter",
                  stats.netProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                )}>
                  {formatCurrency(stats.netProfit)}
                </h3>
              </div>

              {/* Grid Statistics */}
              <div className="grid grid-cols-2 gap-4">
                <StatCard 
                  label="Win Rate" 
                  value={`${stats.winRate.toFixed(1)}%`} 
                  subLabel={`${stats.winners}W - ${stats.losers}L`}
                  icon={Target}
                  color="blue"
                />
                <StatCard 
                  label="Profit Factor" 
                  value={stats.profitFactor === Infinity ? 'MAX' : stats.profitFactor.toFixed(2)} 
                  subLabel="Risk/Reward Ratio"
                  icon={TrendingUp}
                  color="emerald"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <StatCard 
                  label="Avg. Winner" 
                  value={formatCurrency(stats.avgWin)} 
                  subLabel="Mean positive trade"
                  icon={TrendingUp}
                  color="emerald"
                />
                <StatCard 
                  label="Avg. Loser" 
                  value={formatCurrency(stats.avgLoss)} 
                  subLabel="Mean negative trade"
                  icon={TrendingDown}
                  color="rose"
                />
              </div>

              {/* Footer Note */}
              <div className="p-6 bg-slate-50 dark:bg-zinc-800/50 rounded-[32px] border border-slate-100 dark:border-zinc-800">
                <p className="text-[10px] leading-relaxed text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-widest text-center">
                  Report generated on {new Date().toLocaleDateString()} for total {stats.total} closed positions.
                </p>
              </div>
            </div>

            {/* Action */}
            <div className="p-8 pt-0 mt-4">
              <button 
                onClick={() => window.print()}
                className="w-full py-5 bg-blue-600 text-white rounded-[28px] font-black text-lg shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center space-x-3"
              >
                <Download size={20} strokeWidth={3} />
                <span>Export as PDF</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function StatCard({ label, value, subLabel, icon: Icon, color }: any) {
  const colorMap: any = {
    blue: "text-blue-500 bg-blue-500/10",
    emerald: "text-emerald-500 bg-emerald-500/10",
    rose: "text-rose-500 bg-rose-500/10"
  };

  return (
    <div className="p-6 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-[32px] space-y-3">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", colorMap[color])}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">{label}</p>
        <p className="text-xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{value}</p>
        <p className="text-[9px] font-bold text-slate-400 dark:text-zinc-600 uppercase tracking-tighter mt-1">{subLabel}</p>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
