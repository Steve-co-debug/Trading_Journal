import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, DollarSign, Euro, CircleDollarSign } from 'lucide-react';
import { cn } from '../../lib/utils';

interface CurrencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCurrency: string;
  onSelect: (currency: string) => void;
}

const CURRENCIES = [
  { label: 'United States Dollar', code: 'USD', symbol: '$' },
  { label: 'Euro', code: 'EUR', symbol: '€' },
  { label: 'British Pound', code: 'GBP', symbol: '£' },
  { label: 'Japanese Yen', code: 'JPY', symbol: '¥' },
  { label: 'Bitcoin', code: 'BTC', symbol: '₿' },
  { label: 'Ethereum', code: 'ETH', symbol: 'Ξ' },
];

export default function CurrencyModal({ isOpen, onClose, currentCurrency, onSelect }: CurrencyModalProps) {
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
            className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-[48px] shadow-2xl border border-slate-100 dark:border-zinc-800 flex flex-col max-h-[85vh] overflow-hidden"
          >
            {/* Header */}
            <div className="p-8 pb-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center">
                  <CircleDollarSign size={24} strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Currency</h2>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">Global Standards</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-all active:scale-90"
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-hide">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => {
                    onSelect(c.symbol);
                    onClose();
                  }}
                  className={cn(
                    "w-full flex items-center justify-between p-5 rounded-[32px] transition-all group active:scale-[0.98]",
                    currentCurrency === c.symbol 
                      ? "bg-blue-600 text-white shadow-xl shadow-blue-500/20" 
                      : "hover:bg-slate-50 dark:hover:bg-zinc-800/50"
                  )}
                >
                  <div className="flex items-center space-x-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black font-mono",
                      currentCurrency === c.symbol ? "bg-white/20" : "bg-slate-100 dark:bg-zinc-800 text-slate-400"
                    )}>
                      {c.symbol}
                    </div>
                    <div className="flex flex-col items-start">
                      <span className={cn(
                        "text-sm font-black tracking-tight leading-none",
                        currentCurrency === c.symbol ? "text-white" : "text-slate-700 dark:text-zinc-300"
                      )}>
                        {c.label}
                      </span>
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest mt-1.5",
                        currentCurrency === c.symbol ? "text-white/60" : "text-slate-400 dark:text-zinc-500"
                      )}>
                        {c.code}
                      </span>
                    </div>
                  </div>
                  {currentCurrency === c.symbol && (
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <Check size={20} strokeWidth={3} />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="p-8 pt-0 mt-4">
              <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-600">
                Synchronized across all journals
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
