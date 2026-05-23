import { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { tradeService } from '../../services/trades';
import { auth } from '../../services/firebase';
import { ChevronDown, TrendingUp, TrendingDown, Activity, Calendar, Award } from 'lucide-react';
import { cn, formatCurrency } from '../../lib/utils';
import { format, isToday, isSameWeek, isSameMonth, isSameYear, startOfDay } from 'date-fns';
import { Trade } from '../../types';
import { useAuthState } from 'react-firebase-hooks/auth';

type TimeFilter = 'This Month' | 'Today' | 'This Week' | 'Last Month' | 'This Year' | 'Last Year' | 'Custom';

export default function StatisticsScreen() {
  const [user] = useAuthState(auth);
  const [filter, setFilter] = useState<TimeFilter>('This Month');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrades = async () => {
      setLoading(true);
      try {
        const data = await tradeService.getTrades();
        setTrades(data);
      } catch (error) {
        console.error('Failed to fetch trades', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrades();
  }, [user]);

  const stats = useMemo(() => {
    if (!trades) return null;
    
    const now = new Date();
    const filtered = trades.filter(t => {
      const d = new Date(t.date);
      switch (filter) {
        case 'Today': return isToday(d);
        case 'This Week': return isSameWeek(d, now);
        case 'This Month': return isSameMonth(d, now);
        case 'This Year': return isSameYear(d, now);
        // last month etc would need more logic, keeping simple for now
        default: return true;
      }
    });

    const profits = filtered.filter(t => t.type === 'profit');
    const losses = filtered.filter(t => t.type === 'loss');
    
    const totalProfits = profits.reduce((acc, t) => acc + t.amount, 0);
    const totalLosses = losses.reduce((acc, t) => acc + t.amount, 0);
    const netPnl = totalProfits - totalLosses;
    const totalTrades = filtered.length;
    const winRate = totalTrades > 0 ? (profits.length / totalTrades) * 100 : 0;
    
    // Average daily PNL
    const daysWithTrades = new Set(filtered.map(t => t.date)).size;
    const avgDailyPnl = daysWithTrades > 0 ? netPnl / daysWithTrades : 0;

    // Analytics
    const activeDays = daysWithTrades;
    const highestProfit = profits.length > 0 ? Math.max(...profits.map(t => t.amount)) : 0;
    const biggestLoss = losses.length > 0 ? Math.max(...losses.map(t => t.amount)) : 0;

    return { totalProfits, totalLosses, netPnl, totalTrades, winRate, avgDailyPnl, activeDays, highestProfit, biggestLoss };
  }, [trades, filter]);

  if (loading || !stats) {
    return (
      <div className="p-6 flex items-center justify-center py-40">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Stats</h1>
        <div className="relative group">
          <button className="flex items-center space-x-2 bg-white dark:bg-zinc-900 px-4 py-2 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-slate-50 dark:hover:bg-zinc-800 active:scale-95">
            <span>{filter}</span>
            <ChevronDown size={14} strokeWidth={3} />
          </button>
          
          <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-zinc-800 p-2 opacity-0 scale-95 pointer-events-none group-focus-within:opacity-100 group-focus-within:scale-100 group-focus-within:pointer-events-auto transition-all z-20">
            {(['Today', 'This Week', 'This Month', 'This Year'] as TimeFilter[]).map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className="w-full text-left px-4 py-3 rounded-2xl text-[10px] uppercase tracking-widest font-black hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-[48px] p-10 space-y-10 border border-slate-100 dark:border-zinc-800 shadow-sm relative overflow-hidden group">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors" />
        <div className="absolute top-0 right-0 p-10 opacity-[0.03] text-blue-500 pointer-events-none group-hover:scale-110 transition-transform">
          <Award size={140} />
        </div>
        
        <div className="grid grid-cols-2 gap-10">
          <div className="space-y-2">
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] flex items-center space-x-1">
              <TrendingUp size={12} strokeWidth={3} /> <span>Profits</span>
            </span>
            <p className="text-3xl font-black font-mono tracking-tighter text-emerald-600">+{formatCurrency(stats.totalProfits)}</p>
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] flex items-center space-x-1">
              <TrendingDown size={12} strokeWidth={3} /> <span>Losses</span>
            </span>
            <p className="text-3xl font-black font-mono tracking-tighter text-rose-600">-{formatCurrency(stats.totalLosses)}</p>
          </div>
        </div>
        
        <div className="pt-10 border-t border-slate-50 dark:border-zinc-800/50">
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] flex items-center space-x-1">
             <Activity size={12} strokeWidth={3} /> <span>Net Performance</span>
          </span>
          <p className={cn(
            "text-5xl font-black font-mono tracking-tighter mt-2",
            stats.netPnl >= 0 ? "text-blue-600" : "text-rose-600"
          )}>
            {stats.netPnl < 0 && '- '} {formatCurrency(Math.abs(stats.netPnl))}
          </p>
        </div>
      </div>

      {/* Daily Average Card */}
      <div className="bg-slate-900 dark:bg-blue-600 rounded-[32px] p-8 flex items-center justify-between text-white shadow-2xl shadow-slate-900/10 dark:shadow-blue-600/20 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative flex items-center space-x-4">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <Activity size={24} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Daily Power</p>
            <span className="font-bold text-lg tracking-tight">Average PNL</span>
          </div>
        </div>
        <span className="relative text-2xl font-black font-mono tracking-tighter">${stats.avgDailyPnl.toFixed(2)}</span>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-6">
        <MetricCard label="Total Trades" value={stats.totalTrades} />
        <MetricCard label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} progress={stats.winRate} />
        <MetricCard label="Profitable" value={stats.totalProfits > 0 ? stats.totalProfits.toFixed(0) : 0} light labelClass="text-emerald-500" valueClass="text-emerald-600" />
        <MetricCard label="Deficit" value={stats.totalLosses > 0 ? stats.totalLosses.toFixed(0) : 0} light labelClass="text-rose-500" valueClass="text-rose-600" />
      </div>

      {/* Other Analytics */}
      <div className="bg-white dark:bg-zinc-900 rounded-[48px] p-10 border border-slate-100 dark:border-zinc-800 shadow-sm">
        <div className="space-y-8">
          <AnalyticItem label="Active Days" value={stats.activeDays} />
          <AnalyticItem label="Inactive Days" value="0" valueClass="text-rose-500" />
          <AnalyticItem label="Highest Profit" value={`$${stats.highestProfit.toFixed(0)}`} valueClass="text-emerald-600" />
          <AnalyticItem label="Biggest Loss" value={`$${stats.biggestLoss.toFixed(0)}`} valueClass="text-rose-600" />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, light, labelClass = "text-slate-900 dark:text-white", valueClass = "text-slate-900 dark:text-white", progress }: any) {
  return (
    <div className={cn(
      "p-6 rounded-[32px] border border-slate-100 dark:border-zinc-800 shadow-sm relative overflow-hidden",
      light ? "bg-slate-50 dark:bg-zinc-800/50" : "bg-white dark:bg-zinc-900"
    )}>
      <p className={cn("text-[10px] font-black uppercase tracking-widest mb-2 opacity-60", labelClass)}>{label}</p>
      <div className="flex items-end justify-between">
        <p className={cn("text-2xl font-black font-mono tracking-tighter", valueClass)}>{value}</p>
        {progress !== undefined && (
          <div className="w-10 h-10 rounded-full border-4 border-slate-100 dark:border-zinc-800 flex items-center justify-center text-[10px] font-black text-blue-500 relative">
             <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent -rotate-45" />
          </div>
        )}
      </div>
      {progress !== undefined && (
        <div className="w-full h-1 bg-slate-100 dark:bg-zinc-800 rounded-full mt-4 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full bg-blue-500 rounded-full" 
          />
        </div>
      )}
    </div>
  );
}

function AnalyticItem({ label, value, valueClass = "text-gray-900 dark:text-white" }: any) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-bold text-gray-500 dark:text-zinc-400">{label}</span>
      <span className={cn("font-black font-mono", valueClass)}>{value}</span>
    </div>
  );
}
