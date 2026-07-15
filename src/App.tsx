import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Auth from './components/Auth';
import LandingPage from './components/LandingPage';
import SeekerDashboard from './components/SeekerDashboard';
import EmployerDashboard from './components/EmployerDashboard';
import TechMeshCanvas from './components/TechMeshCanvas';
import { User } from './types';
import { ArrowLeft, Sun, Moon, Sparkles, Cpu, Terminal } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [appInitializing, setAppInitializing] = useState(true);
  const [loadPercent, setLoadPercent] = useState(0);
  const [loadStatus, setLoadStatus] = useState('BOOTSTRAPPING APEX TALENT...');
  const [showAuth, setShowAuth] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Load theme and session on initialization
  useEffect(() => {
    // Session
    const savedUser = localStorage.getItem('job_rec_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (err) {
        console.error('Failed to parse cached user:', err);
        localStorage.removeItem('job_rec_user');
      }
    }

    // Theme preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialDark = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
    setIsDark(initialDark);
  }, []);

  // Futuristic loading simulation for premium feel
  useEffect(() => {
    const statuses = [
      { max: 25, text: 'SECURE CREDENTIAL AUDIT...' },
      { max: 50, text: 'VECTOR MATCH ENGINE CALIBRATION...' },
      { max: 75, text: 'SYNCHRONIZING GEMINI INTUITIVE API...' },
      { max: 95, text: 'LAUNCHING TECHMESH PHYSICS CAVITY...' },
      { max: 100, text: 'PORTAL ESTABLISHED.' }
    ];

    const interval = setInterval(() => {
      setLoadPercent(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setAppInitializing(false);
          }, 350); // small delay for nice fadeout
          return 100;
        }
        
        const next = prev + Math.floor(Math.random() * 8) + 3;
        const boundedNext = Math.min(next, 100);

        // Update status text based on current percentage
        const matchedStatus = statuses.find(s => boundedNext <= s.max) || statuses[statuses.length - 1];
        setLoadStatus(matchedStatus.text);

        return boundedNext;
      });
    }, 70);

    return () => clearInterval(interval);
  }, []);

  // Sync theme status with the document HTML node class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('job_rec_user', JSON.stringify(newUser));
    setShowAuth(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('job_rec_user');
    setShowAuth(false);
  };

  // Demo shortcut login
  const handleExploreDemo = (role: 'seeker' | 'employer') => {
    if (role === 'seeker') {
      const mockSeeker: User = {
        id: 1,
        email: 'candidate@example.com',
        name: 'Alex Johnson',
        role: 'seeker'
      };
      handleLogin(mockSeeker);
    } else {
      const mockEmployer: User = {
        id: 2,
        email: 'employer@example.com',
        name: 'Sarah Smith',
        role: 'employer',
        companyName: 'TechCorp',
        companyDesc: 'Building the future of developer tools and smart productivity platforms.'
      };
      handleLogin(mockEmployer);
    }
  };

  // Switch demo profiles in real-time to test matching states
  const swapDemoRole = () => {
    if (!user) return;
    handleExploreDemo(user.role === 'seeker' ? 'employer' : 'seeker');
  };

  return (
    <AnimatePresence mode="wait">
      {appInitializing ? (
        <motion.div 
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-50 bg-[#020617] flex flex-col items-center justify-center p-6 text-white"
        >
          {/* Animated Glowing Geometric Box logo representing AI Engine */}
          <div className="relative mb-10 group">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-purple-600 to-cyan-400 rounded-2xl blur-xl opacity-60 animate-pulse scale-125" />
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="relative h-20 w-20 bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 rounded-2xl flex items-center justify-center shadow-2xl border border-white/20"
            >
              <Sparkles className="h-10 w-10 text-white animate-pulse" />
            </motion.div>
            
            {/* Spinning orbital dots */}
            <div className="absolute -inset-4 border border-dashed border-cyan-500/30 rounded-full animate-[spin_12s_linear_infinite]" />
            <div className="absolute -inset-8 border border-dashed border-indigo-500/20 rounded-full animate-[spin_18s_linear_infinite]" />
          </div>

          {/* Progress Percent Text */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center space-y-4 max-w-sm w-full"
          >
            <h2 className="text-2xl font-extrabold tracking-tight font-display bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
              APEX TALENT AI
            </h2>

            {/* Custom Modern Glass Progress Bar */}
            <div className="relative h-2 w-full bg-slate-900/60 rounded-full overflow-hidden border border-slate-800/80 p-[1px]">
              <motion.div 
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 rounded-full"
                style={{ width: `${loadPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 font-semibold tracking-wider">
              <span className="flex items-center gap-1">
                <Terminal className="h-3 w-3 text-cyan-400 animate-pulse" />
                {loadStatus}
              </span>
              <span className="text-cyan-400 font-extrabold">{loadPercent}%</span>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div 
          key="app-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative min-h-screen bg-transparent transition-colors duration-500"
        >
          {/* Dedicated Solid Background Color Layer behind canvas */}
          <div className="fixed inset-0 bg-[#f8fafc] dark:bg-[#020617] -z-20 transition-colors duration-500 pointer-events-none" />

          {/* 3D-like Interactive Particle Mesh Background */}
          <TechMeshCanvas isDark={isDark} />
          
          {/* App routing with animation transitions */}
          <AnimatePresence mode="wait">
            {!user ? (
              !showAuth ? (
                <motion.div
                  key="landing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <LandingPage 
                    onGetStarted={() => setShowAuth(true)}
                    onExploreDemo={handleExploreDemo}
                    isDark={isDark}
                    onToggleTheme={toggleTheme}
                  />
                </motion.div>
              ) : (
                <motion.div 
                  key="auth"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="min-h-screen flex flex-col"
                >
                  {/* Minimal navbar on auth view */}
                  <header className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between sticky top-0 z-40 bg-transparent">
                    <button 
                      onClick={() => setShowAuth(false)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/50 dark:border-slate-800/50 transition-all shadow-sm cursor-pointer hover:-translate-x-0.5"
                    >
                      <ArrowLeft className="h-4 w-4 text-indigo-500" />
                      Back to Home
                    </button>

                    <button
                      onClick={toggleTheme}
                      className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/40 dark:border-slate-800 text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                    >
                      {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-indigo-600" />}
                    </button>
                  </header>

                  <div className="flex-1 flex items-center justify-center py-6">
                    <Auth onLoginSuccess={handleLogin} />
                  </div>
                </motion.div>
              )
            ) : user.role === 'seeker' ? (
              <motion.div
                key="seeker-dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <SeekerDashboard 
                  user={user} 
                  onLogout={handleLogout} 
                  isDark={isDark} 
                  onToggleTheme={toggleTheme} 
                />
              </motion.div>
            ) : (
              <motion.div
                key="employer-dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <EmployerDashboard 
                  user={user} 
                  onLogout={handleLogout} 
                  isDark={isDark} 
                  onToggleTheme={toggleTheme} 
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Sandbox Control Hub */}
          {user && (
            <motion.div 
              id="sandbox-shortcuts" 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 100 }}
              className="fixed bottom-4 left-4 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 px-4.5 py-3 rounded-2xl shadow-xl flex items-center gap-3"
            >
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">Sandbox Sync</span>
              </div>
              <span className="text-slate-300 dark:text-slate-800">|</span>
              <button
                id="quick-role-toggle"
                onClick={swapDemoRole}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 dark:text-cyan-400 dark:hover:text-cyan-300 transition-colors cursor-pointer flex items-center gap-1.5"
                title="Instantly swap roles to inspect match score logic in real-time"
              >
                Switch to {user.role === 'seeker' ? 'Sarah Smith (Employer)' : 'Alex Johnson (Candidate)'} →
              </button>
            </motion.div>
          )}

        </motion.div>
      )}
    </AnimatePresence>
  );
}
