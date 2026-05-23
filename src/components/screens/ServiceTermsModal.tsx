import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Scale, FileText, Lock } from 'lucide-react';

interface ServiceTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ServiceTermsModal({ isOpen, onClose }: ServiceTermsModalProps) {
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
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-[48px] shadow-2xl border border-slate-100 dark:border-zinc-800 flex flex-col max-h-[85vh] overflow-hidden"
          >
            {/* Header */}
            <div className="p-8 pb-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center">
                  <Scale size={24} strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Service Terms</h2>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">Legal Agreement v1.0</p>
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
              <Section 
                icon={FileText} 
                title="1. Scope of Service"
                content="Millah is a trading journal application designed to help users track and analyze their financial market activities. We provide the platform, you provide the data."
              />
              
              <Section 
                icon={Lock} 
                title="2. Data & Privacy"
                content="Your trading data is stored securely in our cloud infrastructure. We do not sell your personal data. You retain full ownership of any logs or images uploaded to the platform."
              />

              <Section 
                icon={Shield} 
                title="3. User Responsibility"
                content="You are responsible for the accuracy of the data you enter. Millah is not responsible for financial decisions made based on the analysis provided by the application. Always consult with a financial advisor."
              />

              <Section 
                icon={Scale} 
                title="4. Limitations of Liability"
                content="Millah is provided 'as is' without warranties of any kind. We are not liable for any financial losses or data corruption resulting from the use of our services."
              />

              <div className="p-6 bg-slate-50 dark:bg-zinc-800/50 rounded-[32px] border border-slate-100 dark:border-zinc-800">
                <p className="text-xs leading-relaxed text-slate-500 dark:text-zinc-400 font-medium">
                  By using Millah, you acknowledge that trading involves risk and that this application is a tool for journaling, not a financial advisory service. Last updated: {new Date().toLocaleDateString()}.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-8 pt-0 mt-4">
              <button 
                onClick={onClose}
                className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[28px] font-black text-lg shadow-xl active:scale-[0.98] transition-all"
              >
                I Understand
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Section({ icon: Icon, title, content }: any) {
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-3">
        <Icon size={18} className="text-blue-500" />
        <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">{title}</h4>
      </div>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300 font-medium">
        {content}
      </p>
    </div>
  );
}
