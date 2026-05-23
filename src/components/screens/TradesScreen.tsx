import { tradeService } from '../../services/trades';
import { auth } from '../../services/firebase';
import { format } from 'date-fns';
import { Calendar, ChevronRight, Menu, Smile, Frown, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useMemo, useEffect } from 'react';
import { cn, formatCurrency } from '../../lib/utils';
import CalendarModal from './CalendarModal';
import { Trade } from '../../types';
import { useAuthState } from 'react-firebase-hooks/auth';

export default function TradesScreen() {
  const [user, userLoading] = useAuthState(auth);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTrades = async () => {
    setRefreshing(true);
    try {
      const data = await tradeService.getTrades();
      setTrades(data);
    } catch (error) {
      console.error('Failed to fetch trades', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    const unsubscribe = tradeService.subscribeTrades((data) => {
      setTrades(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const [showCalendar, setShowCalendar] = useState(false);

  const stats = useMemo(() => {
    if (!trades) return { monthlyPnl: 0, dailyGroups: [] };
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyTrades = trades.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const monthlyPnl = monthlyTrades.reduce((acc, t) => acc + (t.type === 'profit' ? t.amount : -t.amount), 0);

    // Group by day
    const groups: Record<string, typeof trades> = {};
    trades.forEach(t => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });

    const sortedGroups = Object.entries(groups)
      .map(([date, dayTrades]) => {
        const net = dayTrades.reduce((acc, t) => acc + (t.type === 'profit' ? t.amount : -t.amount), 0);
        const profit = dayTrades.filter(t => t.type === 'profit').reduce((acc, t) => acc + t.amount, 0);
        const loss = dayTrades.filter(t => t.type === 'loss').reduce((acc, t) => acc + t.amount, 0);
        return { date, net, profit, loss, trades: dayTrades };
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    return { monthlyPnl, dailyGroups: sortedGroups };
  }, [trades]);

  return (
    <div className="p-6 space-y-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Home</h1>
          <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500 mt-1">
            {format(new Date(), 'EEEE, dd MMM')}
          </span>
        </div>
        <button 
          onClick={() => { setRefreshing(true); fetchTrades(); }}
          disabled={loading || refreshing}
          className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex items-center justify-center shadow-sm active:scale-90 transition-all"
        >
          <RefreshCcw size={20} className={cn("text-slate-600 dark:text-zinc-400", (loading || refreshing) && "animate-spin")} />
        </button>
      </div>

      {/* Monthly card */}
      <div className="relative group overflow-hidden bg-white dark:bg-zinc-900 p-8 rounded-[40px] shadow-sm border border-slate-100 dark:border-zinc-800 transition-all hover:shadow-xl hover:shadow-blue-500/5">
        <div className="absolute -right-4 -top-4 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors" />
        
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-[0.2em] mb-2">Portfolio Performance</p>
            <h2 className={cn(
              "text-4xl font-black font-mono tracking-tighter",
              stats.monthlyPnl >= 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {stats.monthlyPnl < 0 && '- '} {formatCurrency(Math.abs(stats.monthlyPnl))}
            </h2>
          </div>
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center",
            stats.monthlyPnl >= 0 ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500" : "bg-rose-50 dark:bg-rose-500/10 text-rose-500"
          )}>
            <Smile size={24} className={cn(stats.monthlyPnl < 0 && "hidden")} />
            <Frown size={24} className={cn(stats.monthlyPnl >= 0 && "hidden")} />
          </div>
        </div>
      </div>

      {/* Calendar Button */}
      <button 
        onClick={() => setShowCalendar(true)}
        className="group relative w-full bg-slate-900 dark:bg-blue-600 text-white p-6 rounded-[32px] flex items-center justify-between shadow-2xl shadow-slate-900/10 dark:shadow-blue-600/20 active:scale-[0.98] transition-all overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative flex items-center space-x-4">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <Calendar size={18} />
          </div>
          <div className="text-left">
            <p className="text-xs font-black uppercase tracking-widest opacity-60">Insight</p>
            <span className="font-bold text-lg">Calendar View</span>
          </div>
        </div>
        <ChevronRight size={20} className="relative group-hover:translate-x-1 transition-transform" />
      </button>

      {/* Daily Logs */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-[0.2em]">Activity Logs</h3>
          <div className="w-8 h-[1px] bg-slate-100 dark:bg-zinc-800" />
        </div>
        {stats.dailyGroups.map((group) => (
          <DailyCard key={group.date} group={group} />
        ))}
        {stats.dailyGroups.length === 0 && (
          <div className="py-20 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 bg-slate-50 dark:bg-zinc-900 rounded-full flex items-center justify-center">
              <Calendar size={24} className="text-slate-300 dark:text-zinc-700" />
            </div>
            <p className="font-mono text-xs text-slate-400 tracking-wider uppercase">Vault is empty</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCalendar && (
          <CalendarModal 
            onClose={() => setShowCalendar(false)} 
            trades={trades || []} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DailyCard({ group }: { group: any, key?: any }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isToday = group.date === format(new Date(), 'yyyy-MM-dd');
  const formattedDate = isToday ? `Today` : format(new Date(group.date + 'T12:00:00'), 'EEEE');
  const fullDate = format(new Date(group.date + 'T12:00:00'), 'dd MMM yyyy');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layout
      className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all"
    >
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex justify-between items-start mb-6 cursor-pointer"
      >
        <div>
          <h4 className="text-lg font-black text-slate-900 dark:text-zinc-100">{formattedDate}</h4>
          <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">{fullDate}</p>
        </div>
        <div className="flex flex-col items-end">
          <span className={cn(
            "font-black font-mono text-xl tracking-tighter",
            group.net >= 0 ? "text-blue-500" : "text-rose-500"
          )}>
            {group.net < 0 && '- '} ${Math.abs(group.net).toFixed(2)}
          </span>
          <div className="flex items-center space-x-2 mt-1">
             <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{group.trades.length} Trades</span>
             <ChevronRight size={12} className={cn("text-slate-300 transition-transform", isExpanded && "rotate-90")} />
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden space-y-3 mb-6"
          >
            {group.trades.map((trade: any) => (
              <div key={trade.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-800/50 rounded-2xl border border-slate-100/50 dark:border-zinc-800/50">
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black uppercase",
                    trade.type === 'profit' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                  )}>
                    {trade.pair?.slice(0, 2) || '??'}
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-700 dark:text-zinc-300">{trade.pair || 'Unknown'}</p>
                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">{trade.time} • {trade.side || 'Long'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "text-xs font-black font-mono",
                    trade.type === 'profit' ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {trade.type === 'profit' ? '+' : '-'} {formatCurrency(trade.amount)}
                  </p>
                  <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">{trade.status || 'Closed'}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center space-x-3 pt-4 border-t border-slate-50 dark:border-zinc-800/50">
        <div className="flex-1 px-4 py-3 bg-emerald-50/50 dark:bg-emerald-500/5 text-emerald-600 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Smile size={14} strokeWidth={2.5} />
            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Profit</span>
          </div>
          <span className="text-xs font-black font-mono tracking-tight">${group.profit.toFixed(2)}</span>
        </div>
        <div className="flex-1 px-4 py-3 bg-rose-50/50 dark:bg-rose-500/5 text-rose-600 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Frown size={14} strokeWidth={2.5} />
            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Loss</span>
          </div>
          <span className="text-xs font-black font-mono tracking-tight">${group.loss.toFixed(2)}</span>
        </div>
      </div>
    </motion.div>
  );
}
