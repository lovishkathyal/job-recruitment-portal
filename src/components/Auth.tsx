import React, { useState } from 'react';
import { User, Briefcase, Mail, Lock, UserCheck, Building } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthProps {
  onLoginSuccess: (user: any) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'seeker' | 'employer'>('seeker');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyDesc, setCompanyDesc] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Quick fill defaults to make evaluation very fast and user-friendly
  const handleQuickFill = (type: 'seeker' | 'employer') => {
    if (type === 'seeker') {
      setEmail('candidate@example.com');
      setPassword('password123');
      setIsLogin(true);
      setRole('seeker');
    } else {
      setEmail('employer@example.com');
      setPassword('password123');
      setIsLogin(true);
      setRole('employer');
    }
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    if (!isLogin && !name) {
      setError('Please provide your name.');
      setLoading(false);
      return;
    }

    if (!isLogin && role === 'employer' && !companyName) {
      setError('Please provide your company name.');
      setLoading(false);
      return;
    }

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin
      ? { email, password }
      : { email, password, name, role, companyName, companyDesc };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed. Please try again.');
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-container" className="flex min-h-[85vh] items-center justify-center px-4 py-8 sm:px-6 lg:px-8 bg-transparent">
      <motion.div 
        id="auth-card" 
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="w-full max-w-md space-y-8 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-slate-100/60 dark:border-slate-800/60 transition-all duration-500 hover:shadow-indigo-500/5 dark:hover:shadow-indigo-500/10"
      >
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white shadow-md">
            <Briefcase id="logo-icon" className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
            {isLogin ? 'Sign in to your account' : 'Create your account'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              id="switch-mode-btn"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="font-bold text-indigo-600 dark:text-cyan-400 hover:text-indigo-500 dark:hover:text-cyan-300 transition-colors cursor-pointer underline"
            >
              {isLogin ? 'Register here' : 'Sign in here'}
            </button>
          </p>
        </div>

        {error && (
          <div id="auth-error" className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="space-y-4">
              {/* Role Selection */}
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-2">I want to:</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    id="role-seeker-btn"
                    type="button"
                    onClick={() => setRole('seeker')}
                    className={`p-3 text-center rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      role === 'seeker'
                        ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                  >
                    <UserCheck className="h-4 w-4 text-indigo-500" /> Find Jobs
                  </button>
                  <button
                    id="role-employer-btn"
                    type="button"
                    onClick={() => setRole('employer')}
                    className={`p-3 text-center rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      role === 'employer'
                        ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                  >
                    <Building className="h-4 w-4 text-purple-500" /> Hire Talent
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label htmlFor="name" className="sr-only">Full Name</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <User className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-3 pl-10 pr-3 text-slate-900 dark:text-white placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm focus:outline-none transition-all shadow-xs"
                    placeholder="Full Name"
                  />
                </div>
              </div>

              {/* Employer Fields */}
              {role === 'employer' && (
                <div className="space-y-4 animate-slideIn">
                  <div>
                    <label htmlFor="companyName" className="sr-only">Company Name</label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                        <Building className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
                      </div>
                      <input
                        id="companyName"
                        name="companyName"
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-3 pl-10 pr-3 text-slate-900 dark:text-white placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm focus:outline-none transition-all shadow-xs"
                        placeholder="Company Name"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="companyDesc" className="sr-only">Company Description</label>
                    <textarea
                      id="companyDesc"
                      name="companyDesc"
                      value={companyDesc}
                      onChange={(e) => setCompanyDesc(e.target.value)}
                      rows={2}
                      className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-slate-900 dark:text-white placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm focus:outline-none transition-all shadow-xs resize-none"
                      placeholder="Brief Company Description"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Mail className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
                </div>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-3 pl-10 pr-3 text-slate-900 dark:text-white placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm focus:outline-none transition-all shadow-xs"
                  placeholder="Email address"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Lock className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-3 pl-10 pr-3 text-slate-900 dark:text-white placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm focus:outline-none transition-all shadow-xs"
                  placeholder="Password"
                />
              </div>
            </div>
          </div>

          <div>
            <button
              id="submit-auth-btn"
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-3 py-3 text-sm font-extrabold text-white disabled:opacity-50 cursor-pointer transition-all shadow-md shadow-indigo-500/10 hover:-translate-y-0.5 active:translate-y-0"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Register'}
            </button>
          </div>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
          <span className="flex-shrink mx-4 text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest font-mono">Demo Quick Access</span>
          <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            id="quick-seeker-btn"
            onClick={() => handleQuickFill('seeker')}
            className="text-xs py-2.5 px-3 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:text-indigo-600 dark:hover:text-cyan-400 cursor-pointer text-center font-bold transition-all"
          >
            Candidate Sandbox
          </button>
          <button
            id="quick-employer-btn"
            onClick={() => handleQuickFill('employer')}
            className="text-xs py-2.5 px-3 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:text-indigo-600 dark:hover:text-cyan-400 cursor-pointer text-center font-bold transition-all"
          >
            Recruiter Sandbox
          </button>
        </div>
      </motion.div>
    </div>
  );
}
