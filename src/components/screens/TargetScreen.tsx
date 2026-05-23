import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, ChevronDown, Check, X, Target as TargetIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { targetService } from '../../services/targets';
import { auth } from '../../services/firebase';
import { format, addMonths, subMonths } from 'date-fns';
import { useAuthState } from 'react-firebase-hooks/auth';

type TargetType = 'Daily' | 'Monthly' | 'Custom';

export default function TargetScreen() {
  const [user] = useAuthState(auth);
  const [activeType, setActiveType] = useState<TargetType>('Monthly');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showAdd, setShowAdd] = useState(false);
  const [targets, setTargets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTarget, setSelectedTarget] = useState<any>(null);
  const [showAddSavings, setShowAddSavings] = useState(false);

  const fetchTargets = async () => {
    try {
      const data = await targetService.getTargets();
      setTargets(data);
    } catch (error) {
      console.error('Failed to fetch targets', error);
    }
  };

  useEffect(() => {
    setLoading(true);
    const unsubscribe = targetService.subscribeTargets((data) => {
      setTargets(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const filteredTargets = useMemo(() => {
    return targets.filter(t => t.month === format(currentDate, 'yyyy-MM') && t.type === activeType.toLowerCase());
  }, [targets, currentDate, activeType]);

  return (
    <div className="p-6 space-y-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Targets</h1>
          <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500 mt-1">Set & Achieve</span>
        </div>
        <div className="flex items-center space-x-1 glass dark:bg-zinc-800/40 p-1 rounded-2xl ring-1 ring-black/5 dark:ring-white/5">
          <button 
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="p-2 hover:bg-slate-50 dark:hover:bg-zinc-700/50 rounded-xl transition-colors"
          >
            <ChevronLeft size={14} strokeWidth={3} />
          </button>
          <span className="text-[10px] font-black uppercase tracking-widest min-w-20 text-center text-slate-600 dark:text-zinc-300">
            {format(currentDate, 'MMM yyyy')}
          </span>
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="p-2 hover:bg-slate-50 dark:hover:bg-zinc-700/50 rounded-xl transition-colors"
          >
            <ChevronRight size={14} strokeWidth={3} />
          </button>
        </div>
      </div>

      {/* Segmented Control */}
      <div className="p-1.5 bg-slate-100 dark:bg-zinc-900/80 rounded-[28px] flex ring-1 ring-black/5 dark:ring-white/5">
        {(['Daily', 'Monthly', 'Custom'] as TargetType[]).map(type => (
          <button 
            key={type}
            onClick={() => setActiveType(type)}
            className={cn(
              "flex-1 py-4 rounded-[22px] text-[10px] uppercase tracking-[0.15em] font-black transition-all duration-300",
              activeType === type ? "bg-white dark:bg-zinc-800 text-blue-600 shadow-sm ring-1 ring-black/[0.02] dark:ring-white/[0.02]" : "text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
            )}
          >
            {type}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-zinc-900 rounded-[48px] border border-slate-100 dark:border-zinc-800 shadow-sm min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center py-20">
             <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (!filteredTargets || filteredTargets.length === 0) ? (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-blue-50 dark:bg-blue-500/10 text-blue-500 rounded-3xl flex items-center justify-center mx-auto rotate-12 group hover:rotate-0 transition-transform duration-500">
              <TargetIcon size={40} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">No Active Pursuits</p>
              <button 
                onClick={() => setShowAdd(true)}
                className="mt-4 text-blue-600 font-black text-[10px] uppercase tracking-[0.2em] hover:opacity-70 transition-opacity border-b-2 border-blue-600/20 pb-1"
              >
                + Define New Target
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-4">
            {filteredTargets.map(target => {
              const savedAmount = target.savedAmount || 0;
              const percent = Math.min(100, Math.round((savedAmount / target.amount) * 100));
              const isCompleted = savedAmount >= target.amount;

              return (
                <div 
                  key={target.id} 
                  className="p-6 bg-slate-50/50 dark:bg-zinc-800/30 rounded-[32px] border border-transparent hover:border-slate-100 dark:hover:border-zinc-700/50 transition-all group flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-white dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-blue-500 shadow-sm ring-1 ring-black/[0.03]">
                        <TargetIcon size={20} strokeWidth={2.5} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                          {target.type} Plan
                        </p>
                        <p className="text-2xl font-black font-mono tracking-tighter dark:text-zinc-100 font-black">
                          ${target.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedTarget(target);
                        setShowAddSavings(true);
                      }}
                      className="p-3 bg-white dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shadow-xs border border-slate-100 dark:border-zinc-700 transition-all active:scale-95"
                      title="Record savings"
                    >
                      <Plus size={16} strokeWidth={3} />
                    </button>
                  </div>

                  {/* Progress Indicator */}
                  <div className="space-y-2 bg-white dark:bg-zinc-900/50 p-4 rounded-2xl border border-slate-100/50 dark:border-zinc-800/50">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                      <span className="text-slate-400 dark:text-zinc-500">
                        Saved: <span className="font-mono text-slate-700 dark:text-zinc-200">${savedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </span>
                      <span className={cn(
                        "font-black font-mono",
                        isCompleted ? "text-emerald-500" : "text-blue-600 dark:text-blue-400"
                      )}>
                        {percent}%
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          isCompleted ? "bg-emerald-500" : "bg-blue-600 dark:bg-blue-500"
                        )} 
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FAB - Adjusted to avoid duplication in App.tsx if needed, but let's keep it styled nicely */}
      {/* Note: App.tsx FAB is only on 'trades' tab, so this is fine for 'target' tab */}
      <motion.button 
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        onClick={() => setShowAdd(true)}
        className="fixed bottom-28 right-6 w-16 h-16 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl flex items-center justify-center shadow-2xl z-40"
      >
        <Plus size={28} strokeWidth={3} />
      </motion.button>

      <AnimatePresence>
        {showAdd && <AddTargetModal onClose={() => setShowAdd(false)} />}
        {showAddSavings && selectedTarget && (
          <RecordSavingsModal target={selectedTarget} onClose={() => { setShowAddSavings(false); setSelectedTarget(null); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function RecordSavingsModal({ target, onClose }: { target: any; onClose: () => void }) {
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<'add' | 'set'>('add'); // 'add' = add to current, 'set' = set total
  const [saving, setSaving] = useState(false);

  const currentSaved = target.savedAmount || 0;

  const handleSave = async () => {
    const value = parseFloat(amount);
    if (isNaN(value) || value < 0) return;

    setSaving(true);
    try {
      const newTotal = mode === 'add' ? currentSaved + value : value;
      await targetService.updateTargetSavedAmount(target.id, newTotal);
      onClose();
    } catch (err) {
      console.error('Failed to update target savings', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
        className="absolute inset-0 bg-[#09090b]/80 backdrop-blur-xl" 
        onClick={onClose} 
      />
      
      <motion.div 
        initial={{ y: '100%', scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: '100%', scale: 0.95 }}
        className="relative bg-white dark:bg-zinc-900 w-full max-w-lg rounded-[48px] overflow-hidden flex flex-col shadow-2xl ring-1 ring-black/5 dark:ring-white/5 p-10"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex flex-col">
            <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Record Progress</h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target of ${target.amount.toFixed(2)}</span>
          </div>
          <button onClick={onClose} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} strokeWidth={3} />
          </button>
        </div>

        {/* Info stats */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-zinc-800/30 p-6 rounded-3xl mb-8">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Current Saved</span>
            <p className="text-xl font-black font-mono tracking-tighter text-slate-700 dark:text-zinc-200">${currentSaved.toFixed(2)}</p>
          </div>
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Remaining</span>
            <p className="text-xl font-black font-mono tracking-tighter text-blue-600 dark:text-blue-400">
              ${Math.max(0, target.amount - currentSaved).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="p-1 bg-slate-100 dark:bg-zinc-900 rounded-[20px] flex ring-1 ring-black/5 dark:ring-white/5 mb-8">
          <button 
            type="button"
            onClick={() => setMode('add')}
            className={cn(
              "flex-1 py-3 rounded-2xl text-[10px] uppercase tracking-[0.1em] font-black transition-all",
              mode === 'add' ? "bg-white dark:bg-zinc-800 text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
            )}
          >
            Add Contribution
          </button>
          <button 
            type="button"
            onClick={() => setMode('set')}
            className={cn(
              "flex-1 py-3 rounded-2xl text-[10px] uppercase tracking-[0.1em] font-black transition-all",
              mode === 'set' ? "bg-white dark:bg-zinc-800 text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
            )}
          >
            Set Total Saved
          </button>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">
              {mode === 'add' ? 'Contribution Amount' : 'Total Saved Amount'}
            </label>
            <div className="relative group">
              <input 
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-transparent focus:border-blue-500 rounded-[28px] p-6 pl-14 text-4xl font-black font-mono tracking-tighter outline-none transition-all dark:text-white"
                autoFocus
              />
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500 text-2xl font-black">$</span>
            </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={saving || !amount}
            className="w-full bg-slate-900 dark:bg-blue-600 text-white p-6 rounded-[28px] font-black text-xl shadow-2xl shadow-slate-900/10 dark:shadow-blue-600/20 active:scale-95 transition-all hover:bg-black dark:hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none uppercase tracking-[0.1em]"
          >
            {saving ? 'Updating...' : 'Save Progress'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function AddTargetModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [targetType, setTargetType] = useState<'daily' | 'monthly'>('monthly');
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [amount, setAmount] = useState('');

  const handleSave = async () => {
    if (!amount) return;
    try {
      await targetService.addTarget({
        type: targetType,
        month,
        amount: parseFloat(amount)
      });
      onClose();
    } catch (error) {
      console.error('Failed to add target', error);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
        className="absolute inset-0 bg-[#09090b]/80 backdrop-blur-xl" 
        onClick={onClose} 
      />
      
      <motion.div 
        initial={{ y: '100%', scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: '100%', scale: 0.95 }}
        className="relative bg-white dark:bg-zinc-900 w-full max-w-lg rounded-[48px] overflow-hidden flex flex-col shadow-2xl ring-1 ring-black/5 dark:ring-white/5"
      >
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="p-10 h-full"
            >
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Target Objective</h3>
                <button onClick={onClose} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={20} strokeWidth={3} />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <TargetTypeButton label="Daily Pursuit" description="Set a target for each trading session" onClick={() => { setTargetType('daily'); setStep(2); }} />
                <TargetTypeButton label="Monthly Vision" description="Strategic goal for the entire month" onClick={() => { setTargetType('monthly'); setStep(2); }} />
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="p-10 h-full"
            >
              <div className="flex items-center space-x-4 mb-10">
                <button onClick={() => setStep(1)} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-600 dark:text-zinc-400 shadow-sm transition-all active:scale-90"><ChevronLeft size={20} strokeWidth={3} /></button>
                <div className="flex flex-col">
                  <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white capitalize">{targetType} Target</h3>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Configure Parameters</span>
                </div>
              </div>
              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Temporal Focus</label>
                  <input 
                    type="month" 
                    value={month} 
                    onChange={e => setMonth(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-zinc-800 border border-transparent focus:border-blue-500 rounded-[28px] p-6 font-black text-lg outline-none transition-all dark:text-white"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Financial Threshold</label>
                  <div className="relative group">
                    <input 
                      type="number" 
                      value={amount} 
                      onChange={e => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-slate-50 dark:bg-zinc-800 border border-transparent focus:border-blue-500 rounded-[28px] p-6 pl-14 text-4xl font-black font-mono tracking-tighter outline-none transition-all dark:text-white"
                    />
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500 text-2xl font-black">$</span>
                  </div>
                </div>
                <button 
                  onClick={handleSave}
                  className="w-full bg-slate-900 dark:bg-blue-600 text-white p-6 rounded-[28px] font-black text-xl shadow-2xl shadow-slate-900/10 dark:shadow-blue-600/20 active:scale-95 transition-all hover:bg-black dark:hover:bg-blue-700 mt-4 uppercase tracking-[0.1em]"
                >
                  Establish Target
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function TargetTypeButton({ label, description, onClick }: { label: string, description: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full bg-slate-50 dark:bg-zinc-800 p-8 rounded-[32px] flex items-center justify-between shadow-sm border border-transparent hover:border-blue-500/30 active:scale-[0.98] transition-all group"
    >
      <div className="text-left">
        <span className="text-blue-600 dark:text-blue-400 font-black text-xl tracking-tight block mb-1">{label}</span>
        <p className="text-xs font-bold text-slate-400 dark:text-zinc-500">{description}</p>
      </div>
      <div className="w-10 h-10 bg-white dark:bg-zinc-700 rounded-xl flex items-center justify-center text-blue-500 shadow-sm transition-transform group-hover:translate-x-1">
        <ChevronRight size={20} strokeWidth={3} />
      </div>
    </button>
  );
}
