import * as React from 'react';
import { motion } from 'motion/react';
import { Sun, Moon, Lock, Fingerprint, DollarSign, MessageCircle, Database, FileText, Bug, Share2, Shield, FileCheck, Loader2 } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { cn } from '../../lib/utils';
import { UserProfile } from '../auth/AuthOverlay';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../../services/firebase';
import ServiceTermsModal from './ServiceTermsModal';
import CurrencyModal from './CurrencyModal';
import ReportModal from './ReportModal';
import { tradeService } from '../../services/trades';
import { exportToCSV } from '../../lib/exportUtils';
import { Trade } from '../../types';

export default function SettingsScreen() {
  const { settings, updateSettings } = useSettings();
  const [user] = useAuthState(auth);
  const [isTermsOpen, setIsTermsOpen] = React.useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = React.useState(false);
  const [isReportOpen, setIsReportOpen] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);
  const [trades, setTrades] = React.useState<Trade[]>([]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = await tradeService.getTrades();
      exportToCSV(data);
    } catch (error) {
      console.error('Export failed', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleGenerateReport = async () => {
    setIsExporting(true);
    try {
      const data = await tradeService.getTrades();
      setTrades(data);
      setIsReportOpen(true);
    } catch (error) {
      console.error('Report failed', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-6 space-y-10 max-w-lg mx-auto pb-32">
      <div className="flex flex-col">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Settings</h1>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500 mt-1">Preferences & Support</span>
      </div>

      <UserProfile />

      <Section title="Interface">
        <SettingToggle 
          icon={settings.darkMode ? Moon : Sun} 
          label="Dark Appearance" 
          active={settings.darkMode} 
          onChange={() => updateSettings({ darkMode: !settings.darkMode })} 
        />
        <SettingItem 
          icon={DollarSign} 
          label="Preferred Currency" 
          value={settings.currency} 
          onClick={() => setIsCurrencyOpen(true)}
        />
      </Section>

      <Section title="Security">
        <SettingItem icon={Lock} label="Access Passcode" />
        <SettingToggle 
          icon={Fingerprint} 
          label="Biometric Verification" 
          active={settings.fingerprintEnabled} 
          onChange={() => updateSettings({ fingerprintEnabled: !settings.fingerprintEnabled })} 
        />
      </Section>

      <Section title="Data Management">
        <SettingItem icon={Database} label="Cloud Archival" />
        <SettingItem 
          icon={isExporting ? Loader2 : FileText} 
          label="Export Ledger (.csv)" 
          onClick={handleExport}
        />
        <SettingItem 
          icon={isExporting ? Loader2 : FileCheck} 
          label="Generate Report (.pdf)" 
          onClick={handleGenerateReport}
        />
      </Section>

      <Section title="Support & Legal">
        <SettingItem 
          icon={Bug} 
          label="Report Technical Issue" 
          subLabel="0780952004"
          onClick={() => window.open('tel:0780952004')}
        />
        <SettingItem 
          icon={MessageCircle} 
          label="Contact Support" 
          subLabel="icsap31@gmail.com"
          onClick={() => window.open('mailto:icsap31@gmail.com')}
        />
        <SettingItem icon={Shield} label="Privacy Protocol" />
        <SettingItem 
          icon={FileCheck} 
          label="Service Terms" 
          onClick={() => setIsTermsOpen(true)}
        />
      </Section>

      <div className="flex flex-col items-center justify-center pt-10 pb-20 space-y-2 opacity-50">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-zinc-600">Millah v1.0.5</p>
        <div className="flex items-center space-x-2">
          <div className={cn(
            "w-1.5 h-1.5 rounded-full animate-pulse",
            user ? "bg-emerald-500" : "bg-amber-500"
          )} />
          <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-600">
            {user ? (user.isAnonymous ? 'Local Vault Active' : 'Cloud Sync Active') : 'Offline Mode'}
          </span>
        </div>
      </div>

      <ServiceTermsModal 
        isOpen={isTermsOpen} 
        onClose={() => setIsTermsOpen(false)} 
      />

      <CurrencyModal
        isOpen={isCurrencyOpen}
        onClose={() => setIsCurrencyOpen(false)}
        currentCurrency={settings.currency}
        onSelect={(currency) => updateSettings({ currency })}
      />

      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        trades={trades}
      />
    </div>
  );
}

function Section({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-[0.2em] ml-6">{title}</h3>
      <div className="bg-white/50 dark:bg-zinc-900/50 rounded-[40px] p-2 space-y-1 ring-1 ring-black/[0.03] dark:ring-white/[0.03] backdrop-blur-sm shadow-sm transition-all">
        {children}
      </div>
    </div>
  );
}

function SettingItem({ icon: Icon, label, value, subLabel, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-white dark:hover:bg-zinc-900 rounded-[32px] transition-all group relative overflow-hidden active:scale-[0.98]"
    >
      <div className="flex items-center space-x-4 relative z-10">
        <div className="w-11 h-11 bg-slate-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 shadow-sm transition-all group-hover:rotate-6">
          <Icon size={20} strokeWidth={2} />
        </div>
        <div className="flex flex-col items-start translate-y-[1px]">
          <span className="text-sm font-bold text-slate-700 dark:text-zinc-300 tracking-tight leading-none">{label}</span>
          {subLabel && (
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500 mt-1.5">{subLabel}</span>
          )}
        </div>
      </div>
      {value && <span className="text-xs font-black text-blue-500 font-mono tracking-tighter relative z-10">{value}</span>}
    </button>
  );
}

function SettingToggle({ icon: Icon, label, active, onChange }: any) {
  return (
    <button 
      onClick={onChange}
      className="w-full flex items-center justify-between p-4 bg-transparent hover:bg-white dark:hover:bg-zinc-900 rounded-[32px] transition-all group active:scale-[0.99]"
    >
      <div className="flex items-center space-x-4">
        <div className="w-11 h-11 bg-slate-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-slate-400 shadow-sm transition-all group-hover:rotate-6">
          <Icon size={20} strokeWidth={2} />
        </div>
        <span className="text-sm font-bold text-slate-700 dark:text-zinc-300 tracking-tight">{label}</span>
      </div>
      <div 
        className={cn(
          "w-14 h-7 rounded-full transition-all relative flex items-center px-1",
          active ? "bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)]" : "bg-slate-200 dark:bg-zinc-800"
        )}
      >
        <motion.div 
          animate={{ x: active ? 28 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="w-5 h-5 bg-white rounded-full shadow-lg" 
        />
      </div>
    </button>
  );
}
