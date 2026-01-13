
import React, { useState, useEffect } from 'react';
import { Cpu, Zap, ShieldCheck, Fingerprint, Lock, ChevronRight, Mail, UserPlus, User, ArrowLeft, AlertCircle, ShieldAlert } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (username: string) => void;
  lang: 'ar' | 'en';
}

type AuthMode = 'login' | 'signup';

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, lang }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [shake, setShake] = useState(false);

  // Clear error and shake state when inputs change
  useEffect(() => {
    setError(null);
    setShake(false);
  }, [email, password, username, mode]);

  const getUsers = () => {
    const users = localStorage.getItem('voxa_database_users');
    return users ? JSON.parse(users) : [];
  };

  const triggerError = (msg: string) => {
    setError(msg);
    setShake(true);
    // Vibrate phone if supported
    if (navigator.vibrate) navigator.vibrate(200);
    // Reset shake after animation
    setTimeout(() => setShake(false), 500);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    
    const users = getUsers();

    if (mode === 'signup') {
      if (!username.trim() || !email.trim() || !password.trim()) {
        triggerError(lang === 'ar' ? "يرجى ملء جميع الحقول" : "Please fill all fields");
        return;
      }

      const userExists = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
      if (userExists) {
        triggerError(lang === 'ar' ? "هذا البريد مسجل مسبقاً" : "Email already registered");
        return;
      }

      // Save new user with case-insensitive email check
      const newUser = { username, email: email.toLowerCase(), password };
      localStorage.setItem('voxa_database_users', JSON.stringify([...users, newUser]));
      startAuthProcess(username);
    } else {
      // Login Logic - Strict Check
      const userFound = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
      
      if (!userFound) {
        triggerError(lang === 'ar' ? "عذراً، هذا الحساب غير موجود" : "Account not found");
        return;
      }

      if (userFound.password !== password) {
        triggerError(lang === 'ar' ? "كلمة المرور غير صحيحة!" : "Incorrect password!");
        return;
      }

      // If everything is correct, proceed
      startAuthProcess(userFound.username);
    }
  };

  const handleGuestLogin = () => {
    startAuthProcess(lang === 'ar' ? "زائر_مجهول" : "Guest_User");
  };

  const startAuthProcess = (userLabel: string) => {
    setIsVerifying(true);
    let p = 0;
    const interval = setInterval(() => {
      p += 5;
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setTimeout(() => onLogin(userLabel), 300);
      }
    }, 20);
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-[#020617] flex items-center justify-center p-6 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e1b4b_0%,#020617_100%)]" />
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />
      
      <div className={`relative w-full max-w-md transition-transform ${shake ? 'animate-shake' : ''}`}>
        <div className="text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="w-16 h-16 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center mx-auto mb-4 shadow-[0_0_50px_rgba(79,70,229,0.4)] transition-transform hover:rotate-12">
            <Cpu className="text-white" size={32} />
          </div>
          <h1 className="text-4xl font-black italic tracking-tighter text-white">VOXA <span className="text-indigo-500">OS</span></h1>
          <p className="text-[8px] font-black uppercase tracking-[0.5em] text-indigo-400/60 mt-1">Quantum Neural Core v4.0</p>
        </div>

        {!isVerifying ? (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                <ShieldAlert size={18} className="shrink-0" />
                <span className="text-xs font-bold uppercase tracking-tight">{error}</span>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              {mode === 'signup' && (
                <div className="relative group">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={lang === 'ar' ? "اسمك الكامل..." : "Your Name..."}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-12 py-4 text-white font-bold outline-none focus:border-indigo-500 transition-all placeholder:text-white/20"
                    required
                  />
                  <User className="absolute left-4 top-4 text-white/20 group-focus-within:text-indigo-500 transition-all" size={20} />
                </div>
              )}

              <div className="relative group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={lang === 'ar' ? "البريد الإلكتروني..." : "Email Address..."}
                  className={`w-full bg-white/5 border rounded-2xl px-12 py-4 text-white font-bold outline-none transition-all placeholder:text-white/20 ${error && email ? 'border-red-500/50' : 'border-white/10 focus:border-indigo-500'}`}
                  required
                />
                <Mail className="absolute left-4 top-4 text-white/20 group-focus-within:text-indigo-500 transition-all" size={20} />
              </div>

              <div className="relative group">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={lang === 'ar' ? "كلمة المرور السرية..." : "Secure Password..."}
                  className={`w-full bg-white/5 border rounded-2xl px-12 py-4 text-white font-bold outline-none transition-all placeholder:text-white/20 ${error && password ? 'border-red-500/50' : 'border-white/10 focus:border-indigo-500'}`}
                  required
                />
                <Lock className="absolute left-4 top-4 text-white/20 group-focus-within:text-indigo-500 transition-all" size={20} />
              </div>
              
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-2xl transition-all active:scale-95 group"
              >
                {mode === 'login' 
                  ? (lang === 'ar' ? 'تحقق من الهوية' : 'Verify Identity') 
                  : (lang === 'ar' ? 'إنشاء بروتوكول جديد' : 'Create Protocol')}
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="flex items-center gap-4 py-2">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">{lang === 'ar' ? 'بوابات بديلة' : 'SECURE GATES'}</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleGuestLogin}
                className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                <Fingerprint size={14} />
                {lang === 'ar' ? 'دخول مجهول' : 'Incognito'}
              </button>
              <button
                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                className="flex items-center justify-center gap-2 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-indigo-400 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                {mode === 'login' ? <UserPlus size={14} /> : <ArrowLeft size={14} />}
                {mode === 'login' 
                  ? (lang === 'ar' ? 'سجل الآن' : 'Join Voxa') 
                  : (lang === 'ar' ? 'لديك حساب؟' : 'Have Identity')}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8 text-center animate-in fade-in zoom-in-95">
            <div className="relative w-28 h-28 mx-auto">
              <div className="absolute inset-0 border-4 border-indigo-500/10 rounded-full" />
              <div 
                className="absolute inset-0 border-4 border-indigo-500 rounded-full transition-all duration-300"
                style={{ clipPath: `inset(0 0 0 ${100 - progress}%)` }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Zap className="text-indigo-500 animate-pulse" size={32} />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-white uppercase italic tracking-wider">Establishing Connection...</h3>
              <div className="text-[8px] font-mono text-indigo-400/60 uppercase tracking-widest">
                {progress < 30 ? 'Synchronizing Neural Link...' : progress < 70 ? 'Validating Bio-Data...' : 'Accessing Voxa Kernel...'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginScreen;
