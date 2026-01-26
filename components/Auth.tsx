
import React, { useState } from 'react';
import { Brain, Sparkles, Mail, Lock, User, ArrowRight, Github } from 'lucide-react';

interface Props {
  onLogin: (userData: any) => void;
}

const Auth: React.FC<Props> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth
    onLogin({ name: name || 'Neural Explorer', email, avatar: `https://picsum.photos/seed/${email}/100/100` });
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#030014] flex items-center justify-center p-6 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse [animation-delay:2s]" />
      </div>

      <div className="w-full max-w-md relative animate-in fade-in zoom-in duration-700">
        <div className="glass p-10 rounded-[48px] border-white/10 relative overflow-hidden">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-[0_0_30px_rgba(79,70,229,0.5)] mb-6 rotate-6 hover:rotate-12 transition-transform">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase neon-text mb-2 text-indigo-400">SYNAPSE</h1>
            <p className="text-gray-500 text-xs font-bold tracking-[0.3em] uppercase">Initialize Synaptic Link</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Username" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium" 
                />
              </div>
            )}
            
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="email" 
                placeholder="Neural ID (Email)" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium" 
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="password" 
                placeholder="Access Key" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium" 
              />
            </div>

            <button type="submit" className="w-full py-4 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-200 transition-all flex items-center justify-center gap-3 shadow-xl group">
              {isLogin ? 'Access Brain' : 'Forge Identity'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex items-center gap-4 w-full opacity-30">
              <div className="flex-1 h-px bg-white" />
              <span className="text-[10px] font-bold uppercase tracking-widest">or link with</span>
              <div className="flex-1 h-px bg-white" />
            </div>
            
            <div className="flex gap-4">
              <button className="p-4 glass rounded-2xl hover:bg-white/5 transition-colors">
                <Github className="w-5 h-5 text-gray-400" />
              </button>
              <button className="p-4 glass rounded-2xl hover:bg-white/5 transition-colors">
                <Sparkles className="w-5 h-5 text-indigo-400" />
              </button>
            </div>
          </div>

          <p className="mt-8 text-center text-xs font-bold text-gray-500">
            {isLogin ? "DON'T HAVE AN IDENTITY?" : "ALREADY SYNCED?"}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="ml-2 text-white hover:text-indigo-400 transition-colors underline underline-offset-4"
            >
              {isLogin ? 'SIGN UP' : 'LOGIN'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
