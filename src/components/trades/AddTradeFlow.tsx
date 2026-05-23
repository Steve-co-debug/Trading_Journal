import React, { useState, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smile, Frown, ArrowLeft, Calendar, Clock, Calculator, Camera, Plus, Save, X, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { tradeService } from '../../services/trades';

interface AddTradeFlowProps {
  onClose: () => void;
}

export default function AddTradeFlow({ onClose }: AddTradeFlowProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [type, setType] = useState<'profit' | 'loss'>('profit');
  const [side, setSide] = useState<'long' | 'short'>('long');
  const [status, setStatus] = useState<'open' | 'closed'>('closed');

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    pair: '',
    margin: '',
    note: '',
    amount: '',
    images: [] as string[]
  });

  const handleSave = async () => {
    if (!formData.date || !formData.amount) return;
    
    await tradeService.addTrade({
      type,
      side,
      status,
      date: formData.date,
      time: formData.time,
      pair: formData.pair,
      margin: formData.margin,
      note: formData.note,
      amount: parseFloat(formData.amount),
      images: formData.images,
      symbol: formData.pair.toUpperCase(),
      setup: '', // Can be enhanced later
    });
    onClose();
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && formData.images.length < 3) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ 
          ...prev, 
          images: [...prev.images, reader.result as string] 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center p-0 md:p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        className="absolute inset-0 bg-[#09090b]/80 backdrop-blur-xl" 
        onClick={onClose} 
      />
      
      <motion.div 
        initial={{ y: '100%', scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: '100%', scale: 0.95 }}
        className="relative bg-white dark:bg-zinc-900 w-full max-w-lg h-[92vh] md:h-auto md:max-h-[90vh] md:rounded-[48px] rounded-t-[48px] overflow-hidden flex flex-col shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] ring-1 ring-black/5 dark:ring-white/5"
      >
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-10 flex flex-col h-full"
            >
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Transaction Type</h2>
                <button onClick={onClose} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={20} strokeWidth={3} />
                </button>
              </div>
              <div className="space-y-6">
                <TypeButton 
                  label="Profit" 
                  description="A positive outcome from a trade"
                  icon={Smile} 
                  color="emerald" 
                  onClick={() => { setType('profit'); setStep(2); }} 
                />
                <TypeButton 
                  label="Loss" 
                  description="A negative outcome from a trade"
                  icon={Frown} 
                  color="rose" 
                  onClick={() => { setType('loss'); setStep(2); }} 
                />
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full"
            >
              {/* Header */}
              <div className="p-10 pb-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button onClick={() => setStep(1)} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-600 dark:text-zinc-400 shadow-sm transition-all active:scale-90">
                    <ArrowLeft size={20} strokeWidth={3} />
                  </button>
                  <div className="flex flex-col">
                    <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-none">Journal Entry</h3>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Configure Trade Details</span>
                  </div>
                </div>
                <div className={cn(
                  "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest",
                  type === 'profit' ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-500" : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-500"
                )}>
                  {type}
                </div>
              </div>

              {/* Form Content */}
              <div className="flex-1 overflow-y-auto px-10 space-y-8 pb-32 custom-scrollbar">
                <div className="grid grid-cols-2 gap-6">
                  <Input label="Temporal Date" icon={Calendar} value={formData.date} type="date" onChange={v => setFormData(f => ({ ...f, date: v }))} />
                  <Input label="Temporal Time" icon={Clock} value={formData.time} type="time" onChange={v => setFormData(f => ({ ...f, time: v }))} />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Execution Side</label>
                    <div className="flex p-2 bg-slate-50 dark:bg-zinc-800/50 rounded-3xl space-x-2">
                       {['long', 'short'].map(s => (
                         <button 
                           key={s}
                           onClick={() => setSide(s as any)}
                           className={cn(
                             "flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all",
                             side === s 
                               ? s === 'long' 
                                 ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" 
                                 : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg"
                               : "text-slate-400 dark:text-zinc-500 hover:text-slate-600"
                           )}
                         >
                           {s}
                         </button>
                       ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Position Status</label>
                    <div className="flex p-2 bg-slate-50 dark:bg-zinc-800/50 rounded-3xl space-x-2">
                       {['open', 'closed'].map(s => (
                         <button 
                           key={s}
                           onClick={() => setStatus(s as any)}
                           className={cn(
                             "flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all",
                             status === s 
                               ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg"
                               : "text-slate-400 dark:text-zinc-500 hover:text-slate-600"
                           )}
                         >
                           {s}
                         </button>
                       ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <Input label="Asset Pair" value={formData.pair} placeholder="e.g. BTC/USDT" onChange={v => setFormData(f => ({ ...f, pair: v.toUpperCase() }))} />
                  <Input label="Leverage / Margin" value={formData.margin} placeholder="e.g. 5x" onChange={v => setFormData(f => ({ ...f, margin: v }))} />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Observation Notes</label>
                  <textarea 
                    value={formData.note}
                    onChange={e => setFormData(f => ({ ...f, note: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-transparent focus:border-blue-500 rounded-[28px] p-6 text-sm font-medium outline-none transition-all resize-none h-40 dark:text-zinc-200"
                    placeholder="Document your psychological state or setup details..."
                  />
                </div>

                <div className="space-y-3 relative">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Capital Impact</label>
                  <div className="relative group">
                    <input 
                      type="number"
                      required
                      value={formData.amount}
                      onChange={e => setFormData(f => ({ ...f, amount: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-transparent focus:border-blue-500 rounded-[28px] p-6 pl-14 text-4xl font-black font-mono tracking-tighter outline-none transition-all dark:text-white"
                      placeholder="0.00"
                    />
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500 text-2xl font-black">$</span>
                    <Calculator className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 dark:text-zinc-600 group-focus-within:text-blue-500 transition-colors" size={24} />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4">Visual Evidence ({formData.images.length}/3)</label>
                  <div className="flex space-x-3">
                    {formData.images.map((img, i) => (
                      <div key={i} className="w-24 h-24 rounded-3xl bg-slate-100 dark:bg-zinc-800 overflow-hidden relative shadow-sm ring-1 ring-black/5">
                        <img src={img} className="w-full h-full object-cover" />
                        <button 
                          onClick={() => setFormData(f => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }))}
                          className="absolute top-2 right-2 bg-rose-500 text-white rounded-xl p-1.5 shadow-lg active:scale-90 transition-transform"
                        >
                          <Trash2 size={12} strokeWidth={3} />
                        </button>
                      </div>
                    ))}
                    {formData.images.length < 3 && (
                      <label className="w-24 h-24 rounded-3xl bg-slate-50 dark:bg-zinc-800 border-2 border-dashed border-slate-200 dark:border-zinc-700 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition-all active:scale-95 group">
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        <div className="p-3 bg-white dark:bg-zinc-700 rounded-2xl shadow-sm text-slate-400 group-hover:text-blue-500 transition-colors">
                          <Camera size={24} strokeWidth={2} />
                        </div>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="absolute bottom-0 left-0 right-0 p-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-t border-slate-50 dark:border-zinc-800/50">
                <button 
                  onClick={handleSave}
                  className={cn(
                    "w-full p-6 rounded-[28px] text-white font-black text-xl flex items-center justify-center space-x-4 shadow-2xl transition-all active:scale-[0.98] uppercase tracking-widest",
                    type === 'profit' ? "bg-emerald-500 shadow-emerald-500/30 hover:bg-emerald-600" : "bg-rose-500 shadow-rose-500/30 hover:bg-rose-600"
                  )}
                >
                  <Save size={24} strokeWidth={2.5} />
                  <span>Commit Trade</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function TypeButton({ label, description, icon: Icon, color, onClick }: any) {
  const colors = {
    emerald: "bg-emerald-500 shadow-emerald-500/20 hover:bg-emerald-600",
    rose: "bg-rose-500 shadow-rose-500/20 hover:bg-rose-600"
  };

  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full p-8 rounded-[40px] flex items-center justify-between text-white shadow-2xl active:scale-[0.98] transition-all group",
        colors[color as keyof typeof colors]
      )}
    >
      <div className="flex items-center space-x-6">
        <div className="w-16 h-16 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-md group-hover:rotate-6 transition-transform">
          <Icon size={32} strokeWidth={2.5} />
        </div>
        <div className="text-left">
          <span className="text-2xl font-black block leading-none mb-1">{label}</span>
          <p className="text-xs font-bold opacity-70">{description}</p>
        </div>
      </div>
      <ArrowLeft className="rotate-180 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" size={24} strokeWidth={3} />
    </button>
  );
}

function Input({ label, icon: Icon, value, type = "text", onChange, placeholder }: any) {
  return (
    <div className="space-y-3 flex-1">
      {label && <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-4 leading-none">{label}</label>}
      <div className="relative group">
        <input 
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={e => onChange?.(e.target.value)}
          className={cn(
            "w-full bg-slate-50 dark:bg-zinc-800/50 border border-transparent focus:border-blue-500 rounded-[24px] p-5 text-sm font-black outline-none transition-all dark:text-white",
            Icon && "pl-14"
          )}
        />
        {Icon && <Icon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 dark:text-zinc-600 group-focus-within:text-blue-500 transition-colors" size={22} strokeWidth={2.5} />}
      </div>
    </div>
  );
}
