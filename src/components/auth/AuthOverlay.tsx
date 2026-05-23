import * as React from 'react';
import { signInWithPopup, signOut, signInAnonymously } from 'firebase/auth';
import { auth, googleProvider } from '../../services/firebase';
import { motion } from 'motion/react';
import { LogIn, LogOut, User, Zap } from 'lucide-react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { cn } from '../../lib/utils';

export default function AuthOverlay() {
  const [user, loading] = useAuthState(auth);

  const [error, setError] = React.useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = React.useState(false);

  React.useEffect(() => {
    if (!loading && !user) {
      // Auto-login anonymously to bypass the barrier
      const autoLogin = async () => {
        try {
          await signInAnonymously(auth);
        } catch (err: any) {
          console.error('Auto-login failed', err);
          setError('Failed to initialize local session.');
        }
      };
      autoLogin();
    }
  }, [user, loading]);

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoggingIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error('Login failed', err);
      if (err.code === 'auth/popup-blocked') {
        setError('Popup blocked! Please allow popups or try the "Open in new tab" link below.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Login cancelled.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Network error. Check your connection.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized for Google Login yet.');
      } else {
        setError(`Connect error: ${err.code}.`);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-white dark:bg-[#09090b]">
        <div className="text-center space-y-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"
          />
          <p className="text-sm font-black text-slate-500 uppercase tracking-widest">Initializing...</p>
        </div>
      </div>
    );
  }

  // If user is logged in (anonymously or via Google), don't show overlay
  if (user) return null;

  // Final fallback if auto-login fails
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-white dark:bg-[#09090b]">
      <div className="max-w-md w-full text-center space-y-8">
        <h1 className="text-4xl font-black tracking-tighter text-blue-600">Millah</h1>
        <div className="p-10 bg-slate-50 dark:bg-zinc-900 rounded-[48px] border border-slate-100 dark:border-zinc-800 space-y-4">
          <p className="text-sm font-bold text-slate-500">Failed to start session automatically.</p>
          <button 
            onClick={() => signInAnonymously(auth)}
            className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black"
          >
            Retry Direct Access
          </button>
          {error && <p className="text-xs text-rose-500 font-bold">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function UserProfile() {
  const [user] = useAuthState(auth);
  
  if (!user) return null;

  const isAnonymous = user.isAnonymous;

  return (
    <div className="flex items-center space-x-4 p-6 bg-slate-50 dark:bg-zinc-900/50 rounded-[32px] border border-slate-100 dark:border-zinc-800">
      <div className={cn(
        "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm",
        isAnonymous ? "bg-amber-500 text-white" : "bg-blue-600 shadow-xl"
      )}>
        {isAnonymous ? <Zap size={24} /> : <img src={user.photoURL || ''} className="w-full h-full rounded-2xl" alt="" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-black text-slate-900 dark:text-white truncate">
          {isAnonymous ? 'Guest Vault' : user.displayName}
        </p>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500 truncate">
          {isAnonymous ? 'Restricted to this browser' : user.email}
        </p>
      </div>
      {!isAnonymous && (
        <button 
          onClick={() => signOut(auth)}
          className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-500 rounded-2xl hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all font-black text-[10px] uppercase tracking-widest"
        >
          Logout
        </button>
      )}
      {isAnonymous && (
        <button 
          onClick={() => signInWithPopup(auth, googleProvider)}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20"
        >
          Cloud Sync
        </button>
      )}
    </div>
  );
}
