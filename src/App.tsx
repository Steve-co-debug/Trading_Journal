import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Crosshair, Grid, Settings as SettingsIcon, Plus, Zap, ClipboardCheck } from 'lucide-react';
import { cn } from './lib/utils';
import { useSettings } from './hooks/useSettings';
import TradesScreen from './components/screens/TradesScreen';
import TargetScreen from './components/screens/TargetScreen';
import StatisticsScreen from './components/screens/StatisticsScreen';
import AssessmentsScreen from './components/screens/AssessmentsScreen';
import SettingsScreen from './components/screens/SettingsScreen';
import AddTradeFlow from './components/trades/AddTradeFlow';
import AuthOverlay from './components/auth/AuthOverlay';

type Tab = 'trades' | 'target' | 'stats' | 'assessments' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('trades');
  const [showAddFlow, setShowAddFlow] = useState(false);
  const { settings } = useSettings();

  const renderScreen = () => {
    switch (activeTab) {
      case 'trades': return <TradesScreen />;
      case 'target': return <TargetScreen />;
      case 'stats': return <StatisticsScreen />;
      case 'assessments': return <AssessmentsScreen />;
      case 'settings': return <SettingsScreen />;
    }
  };

  return (
    <div className={cn(
      "min-h-screen flex flex-col transition-colors duration-500",
      settings.darkMode ? "bg-[#09090b] text-zinc-100 dark" : "bg-slate-50 text-slate-900"
    )}>
      {/* Auth is now optional and handled in profile settings if needed */}
      
      {/* Content Area */}
      <main className="flex-1 pb-24 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="h-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Action Buttons */}
      {activeTab === 'trades' && (
        <div className="no-print fixed bottom-28 right-6 flex flex-col items-center space-y-4 z-40">
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            className="w-12 h-12 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-amber-500/20 border border-amber-400/20"
          >
            <Zap size={20} fill="currentColor" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => setShowAddFlow(true)}
            className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-600/30 border border-blue-500/20"
          >
            <Plus size={32} strokeWidth={2.5} />
          </motion.button>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="no-print fixed bottom-6 left-6 right-6 h-20 glass rounded-[32px] flex items-center justify-around px-6 z-50 ring-1 ring-black/5 dark:ring-white/5">
        <NavButton 
          active={activeTab === 'trades'} 
          onClick={() => setActiveTab('trades')} 
          icon={Home} 
          label="Trades" 
        />
        <NavButton 
          active={activeTab === 'target'} 
          onClick={() => setActiveTab('target')} 
          icon={Crosshair} 
          label="Target" 
        />
        <NavButton 
          active={activeTab === 'stats'} 
          onClick={() => setActiveTab('stats')} 
          icon={Grid} 
          label="Stats" 
        />
        <NavButton 
          active={activeTab === 'assessments'} 
          onClick={() => setActiveTab('assessments')} 
          icon={ClipboardCheck} 
          label="Assess" 
        />
        <NavButton 
          active={activeTab === 'settings'} 
          onClick={() => setActiveTab('settings')} 
          icon={SettingsIcon} 
          label="Settings" 
        />
      </nav>

      {/* Add Trade Flow Overlay */}
      <AnimatePresence>
        {showAddFlow && (
          <AddTradeFlow onClose={() => setShowAddFlow(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ 
  active, 
  onClick, 
  icon: Icon, 
  label 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: any; 
  label: string; 
}) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center space-y-1 transition-all duration-300",
        active ? "text-blue-600 scale-110" : "text-gray-400 dark:text-zinc-500"
      )}
    >
      <Icon size={24} strokeWidth={active ? 2.5 : 2} />
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}
