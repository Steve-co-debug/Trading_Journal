import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, addMonths, subMonths, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useMemo } from 'react';
import { cn, formatCurrency } from '../../lib/utils';
import { Trade } from '../../types';

interface CalendarModalProps {
  onClose: () => void;
  trades: Trade[];
}

export default function CalendarModal({ onClose, trades }: CalendarModalProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const stats = useMemo(() => {
    const monthTrades = trades.filter(t => isSameMonth(new Date(t.date), currentDate));
    const profit = monthTrades.filter(t => t.type === 'profit').reduce((acc, t) => acc + t.amount, 0);
    const loss = monthTrades.filter(t => t.type === 'loss').reduce((acc, t) => acc + t.amount, 0);
    return { profit, loss, total: profit - loss };
  }, [trades, currentDate]);

  const getDayNet = (date: Date) => {
    const dayTrades = trades.filter(t => t.date === format(date, 'yyyy-MM-dd'));
    if (dayTrades.length === 0) return null;
    return dayTrades.reduce((acc, t) => acc + (t.type === 'profit' ? t.amount : -t.amount), 0);
  };

  return (
    <div className="fixed inset-0 bg-[#09090b]/80 backdrop-blur-xl z-[200] flex items-end md:items-center justify-center p-4">
      <motion.div 
        initial={{ y: '100%', scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: '100%', scale: 0.95 }}
        className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-[48px] overflow-hidden flex flex-col max-h-[90vh] shadow-2xl ring-1 ring-black/5 dark:ring-white/5"
      >
        {/* Header */}
        <div className="p-10 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-600 dark:text-zinc-400 shadow-sm transition-all active:scale-90">
              <ChevronLeft size={20} strokeWidth={3} />
            </button>
            <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white capitalize">
              {format(currentDate, 'MMMM yyyy')}
            </h3>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-600 dark:text-zinc-400 shadow-sm transition-all active:scale-90">
              <ChevronRight size={20} strokeWidth={3} />
            </button>
          </div>
          <button onClick={onClose} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} strokeWidth={3} />
          </button>
        </div>

        {/* Grid */}
        <div className="px-6 py-2">
          <div className="grid grid-cols-7 gap-1 text-center mb-4">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
              <span key={d} className="text-[10px] font-black text-gray-400">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {/* Empty cells for padding */}
            {Array.from({ length: monthStart.getDay() }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            
            {days.map(day => {
              const net = getDayNet(day);
              const isToday = isSameDay(day, new Date());
              return (
                <div 
                  key={day.toISOString()}
                  className={cn(
                    "aspect-square rounded-2xl flex flex-col items-center justify-center p-1 border border-white/5 shadow-sm",
                    net === null ? "bg-white dark:bg-zinc-900 text-gray-400" :
                    net > 0 ? "bg-emerald-500 text-white" : "bg-red-500 text-white",
                    isToday && net === null && "border-blue-500 border-2"
                  )}
                >
                  <span className="text-[10px] font-black mb-0.5">{format(day, 'd')}</span>
                  {net !== null && (
                    <span className="text-[8px] font-bold leading-none">${Math.abs(net).toFixed(0)}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Footer */}
        <div className="mt-auto p-10 bg-slate-50 dark:bg-zinc-900/50 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-3 gap-6">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Profit</span>
            <span className="text-xl font-black font-mono tracking-tighter text-emerald-600">${stats.profit.toFixed(0)}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Loss</span>
            <span className="text-xl font-black font-mono tracking-tighter text-rose-600">-${stats.loss.toFixed(0)}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Total</span>
            <span className={cn(
              "text-xl font-black font-mono tracking-tighter",
              stats.total >= 0 ? "text-blue-600" : "text-rose-600"
            )}>
              {stats.total < 0 && '-'}${Math.abs(stats.total).toFixed(0)}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
