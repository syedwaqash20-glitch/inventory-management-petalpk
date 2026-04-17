/**
 * components/Auth.tsx
 * Glassmorphism login/register screen for Petal.pk.
 * Matches the existing emerald palette.
 */
import React, { useState } from 'react';
import { login as apiLogin, register as apiRegister, AuthUser } from '../services/apiService';

interface AuthProps {
  onAuthenticated: (user: AuthUser) => void;
}

type AuthMode = 'login' | 'register';

const Auth: React.FC<AuthProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('Petal.pk');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      let user: AuthUser;
      if (mode === 'login') {
        user = await apiLogin(email, password);
      } else {
        user = await apiRegister(email, password, businessName);
      }
      onAuthenticated(user);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 font-inter overflow-hidden relative">
      {/* Animated background orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-emerald-400/8 blur-[160px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-[40%] left-[60%] w-[300px] h-[300px] rounded-full bg-teal-500/8 blur-[80px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-md">

          {/* Logo */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-500 rounded-[2rem] shadow-2xl shadow-emerald-500/30 mb-6 relative">
              <span className="text-4xl font-black text-white">P</span>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-slate-900 animate-pulse" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight mb-2">Petal.pk</h1>
            <p className="text-emerald-400 text-sm font-bold uppercase tracking-widest">Intelligence Cloud</p>
          </div>

          {/* Card */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl">
            {/* Tab switcher */}
            <div className="flex bg-white/5 rounded-2xl p-1 mb-8 border border-white/5">
              {(['login', 'register'] as AuthMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(''); }}
                  className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 ${
                    mode === m
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === 'register' && (
                <div>
                  <label className="block text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder-white/20"
                    placeholder="e.g. Petal.pk"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder-white/20"
                  placeholder="admin@petal.pk"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">
                  Password {mode === 'register' && <span className="text-white/30 normal-case font-bold">(min. 6 characters)</span>}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder-white/20"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-2xl px-5 py-4 text-red-400 text-sm font-bold">
                  ⚠ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-500/50 text-white rounded-2xl font-black uppercase tracking-widest text-sm transition-all duration-200 shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>{mode === 'login' ? 'Signing In...' : 'Creating Account...'}</span>
                  </>
                ) : (
                  <span>{mode === 'login' ? '→ Access Dashboard' : '→ Create Account'}</span>
                )}
              </button>
            </form>

            <p className="text-center text-white/30 text-xs font-bold mt-8">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
                className="text-emerald-400 hover:text-emerald-300 transition-colors underline underline-offset-2"
              >
                {mode === 'login' ? 'Register here' : 'Sign in instead'}
              </button>
            </p>
          </div>

          <p className="text-center text-white/20 text-[10px] font-bold uppercase tracking-widest mt-8">
            Petal.pk Intelligence Cloud v2.0 · Secured by JWT
          </p>
        </div>
      </div>

      {/* Right panel – decorative */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12 relative">
        <div className="max-w-sm text-center">
          <div className="grid grid-cols-2 gap-4 mb-12">
            {[
              { label: 'Orders Tracked', value: '∞', color: 'bg-emerald-500/20 border-emerald-500/30' },
              { label: 'Real-time Sync', value: '✓', color: 'bg-teal-500/20 border-teal-500/30' },
              { label: 'AI Powered', value: '✨', color: 'bg-blue-500/20 border-blue-500/30' },
              { label: 'MongoDB Atlas', value: '🍃', color: 'bg-green-500/20 border-green-500/30' },
            ].map(card => (
              <div key={card.label} className={`${card.color} border backdrop-blur-sm rounded-[1.5rem] p-6 text-center`}>
                <p className="text-4xl font-black text-white mb-2">{card.value}</p>
                <p className="text-white/50 text-[10px] font-black uppercase tracking-widest">{card.label}</p>
              </div>
            ))}
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight mb-4">
            Your Business.<br />Fully Intelligent.
          </h2>
          <p className="text-white/40 text-sm font-medium leading-relaxed">
            Track orders, manage inventory, analyze campaigns, and get AI-powered insights — all in one secure cloud dashboard.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
