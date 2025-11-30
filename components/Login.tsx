
import React, { useState } from 'react';
import { ArrowRight, Lock, User, Sparkles } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network delay for effect
    setTimeout(() => {
      onLogin();
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#1c1917] flex items-center justify-center relative overflow-hidden font-sans">
      {/* 3D Ambient Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-amber-900/20 rounded-full blur-[120px] mix-blend-screen animate-pulse duration-[10s]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-stone-800/40 rounded-full blur-[100px] mix-blend-screen"></div>
        <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-amber-600/10 rounded-full blur-[80px] mix-blend-overlay"></div>
      </div>

      <div className="z-10 w-full max-w-md p-8">
        {/* Card Container */}
        <div className="bg-stone-900/60 backdrop-blur-xl border border-stone-800 rounded-2xl shadow-2xl p-8 relative group overflow-hidden">
          
          {/* Subtle Glass Reflection */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none"></div>

          {/* Logo Section */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-700 to-stone-800 shadow-lg mb-6 border border-stone-700">
               <Sparkles className="text-stone-100" size={28} />
            </div>
            <h1 className="text-3xl font-serif font-bold text-stone-100 tracking-tight">AuthorOps</h1>
            <p className="text-stone-400 text-sm mt-2 font-medium tracking-wide uppercase">Professional Suite</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider ml-1">Identity</label>
              <div className="relative group/input">
                <User className="absolute left-4 top-3.5 text-stone-500 group-focus-within/input:text-amber-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="author@scopex.ai"
                  className="w-full bg-stone-950/50 border border-stone-800 rounded-lg pl-11 pr-4 py-3 text-stone-200 placeholder-stone-600 outline-none focus:border-amber-700 focus:ring-1 focus:ring-amber-700/50 transition-all"
                />
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider ml-1">Access Key</label>
               <div className="relative group/input">
                <Lock className="absolute left-4 top-3.5 text-stone-500 group-focus-within/input:text-amber-500 transition-colors" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-stone-950/50 border border-stone-800 rounded-lg pl-11 pr-4 py-3 text-stone-200 placeholder-stone-600 outline-none focus:border-amber-700 focus:ring-1 focus:ring-amber-700/50 transition-all"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-stone-200 to-stone-400 hover:from-white hover:to-stone-200 text-stone-900 font-bold py-3.5 rounded-lg shadow-lg shadow-stone-900/50 mt-4 transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {isLoading ? (
                 <span className="flex items-center gap-2">Authenticating...</span>
              ) : (
                 <>Enter Suite <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-stone-800 flex justify-between items-center text-xs text-stone-600">
             <span className="hover:text-stone-400 cursor-pointer transition-colors">Forgot credentials?</span>
             <span className="hover:text-stone-400 cursor-pointer transition-colors">Request access</span>
          </div>

        </div>

        {/* Footer Branding */}
        <div className="text-center mt-12 opacity-60">
            <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-bold mb-1">Powered by</p>
            <div className="flex items-center justify-center gap-2">
                <span className="text-lg font-bold text-stone-400 font-serif tracking-tighter">ScopeX</span>
                <span className="text-[8px] align-top text-stone-600 relative top-[-4px]">TM</span>
            </div>
            <p className="text-[10px] text-stone-700 mt-2">© 2024 ScopeX Technologies. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
