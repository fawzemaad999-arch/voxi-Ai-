
import React, { useState } from 'react';
import { 
  X, Lock, Zap, ShieldCheck, Trash2, 
  Cpu, Moon, Sun, Archive, Terminal,
  Loader2, FileDown, Save, ShieldAlert, Download, Globe, Key,
  Flame, Gauge
} from 'lucide-react';
import { AppSettings, ProjectData } from '../types';
// @ts-ignore
import JSZip from 'jszip';

interface SettingsModalProps {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  onClose: () => void;
  currentProject?: ProjectData;
  onReset: () => void;
  onUpdateProjectIcon?: (icon: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  settings, updateSettings, onClose, currentProject, onReset, onUpdateProjectIcon 
}) => {
  const [secretInput, setSecretInput] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [statusMsg, setStatusMsg] = useState('');
  
  const ADMIN_CODE = "7807022192";

  const handleSecretCheck = (val: string) => {
    setSecretInput(val);
    if (val === ADMIN_CODE) {
      setIsAdmin(true);
      if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
    }
  };

  const handleManualKeySelection = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      setStatus('success');
      setStatusMsg('API Key Updated!');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const downloadVoxaStandalone = () => {
    setStatus('processing');
    setStatusMsg('Baking Neural Key into Build...');
    
    const currentKey = process.env.API_KEY || (window as any).VOXA_STANDALONE_KEY || "";

    setTimeout(() => {
      // حقن المفتاح كسكريبت في بداية الهيد لضمان العمل الفوري
      const keyScript = `<script>window.VOXA_STANDALONE_KEY = "${currentKey}"; console.log("VOXA Standalone Core Activated.");</script>`;
      const currentHtml = document.documentElement.outerHTML;
      
      const finalHtml = currentHtml.replace('<head>', `<head>\n  ${keyScript}`);

      const blob = new Blob([finalHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "VOXA_OS_PORTABLE.html";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setStatus('success');
      setStatusMsg('Portable Build Delivered!');
      setTimeout(() => setStatus('idle'), 3000);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[1500] flex items-center justify-center p-4 backdrop-blur-3xl animate-in fade-in">
      <div className="absolute inset-0 bg-black/80" onClick={onClose} />
      
      <div className={`relative w-full max-w-[440px] border rounded-[2.5rem] overflow-hidden shadow-2xl transition-all ${settings.theme === 'dark' ? 'bg-[#0a0f1d]/95 border-white/10 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
        
        <div className={`px-6 py-5 border-b flex items-center justify-between ${settings.theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg"><Cpu size={18} className="text-white" /></div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">النواة الرئيسية</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-all"><X size={20} /></button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[80vh] custom-scrollbar">
          <button 
            onClick={() => updateSettings({ isMaxPower: !settings.isMaxPower })}
            className={`w-full flex items-center justify-between p-5 rounded-[2rem] border transition-all relative overflow-hidden group ${
              settings.isMaxPower 
              ? 'bg-orange-500/10 border-orange-500/40 shadow-[0_0_30px_rgba(249,115,22,0.1)]' 
              : 'bg-white/5 border-white/10'
            }`}
          >
            {settings.isMaxPower && (
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-transparent animate-pulse" />
            )}
            <div className="flex items-center gap-4 relative">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${settings.isMaxPower ? 'bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.4)] rotate-12' : 'bg-white/10 group-hover:bg-white/20'}`}>
                <Zap size={20} className={settings.isMaxPower ? 'text-white' : 'text-gray-400'} fill={settings.isMaxPower ? 'currentColor' : 'none'} />
              </div>
              <div className="text-right">
                <div className={`text-[11px] font-black uppercase tracking-widest ${settings.isMaxPower ? 'text-orange-500' : 'text-white'}`}>بروتوكول الطاقة القصوى</div>
                <div className="text-[8px] opacity-40 uppercase tracking-tighter mt-0.5">تفعيل معالجات Gemini 3 Pro العميقة</div>
              </div>
            </div>
            <div className={`w-12 h-6 rounded-full p-1 transition-all ${settings.isMaxPower ? 'bg-orange-500' : 'bg-white/10'}`}>
              <div className={`w-4 h-4 bg-white rounded-full transition-all transform ${settings.isMaxPower ? 'translate-x-6' : 'translate-x-0'}`} />
            </div>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => updateSettings({ language: settings.language === 'ar' ? 'en' : 'ar' })} 
              className="py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2"
            >
              <Globe size={14} />
              {settings.language === 'ar' ? 'English' : 'العربية'}
            </button>
            <button 
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })} 
              className="py-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-all gap-2 text-[10px] font-black uppercase"
            >
              {settings.theme === 'dark' ? <Sun size={14}/> : <Moon size={14}/>}
              المظهر
            </button>
          </div>

          <button 
            onClick={handleManualKeySelection}
            className="w-full flex items-center justify-center gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 rounded-2xl hover:bg-yellow-500 hover:text-black transition-all group"
          >
            <Key size={18} />
            <span className="text-[10px] font-black uppercase">تنشيط مفتاح API جديد</span>
          </button>

          <div className="space-y-2">
            <span className="text-[9px] font-black opacity-40 uppercase tracking-widest px-1">وصول المشرف</span>
            <input 
              type="password"
              value={secretInput}
              onChange={(e) => handleSecretCheck(e.target.value)}
              placeholder="••••••••••"
              className={`w-full border rounded-2xl px-4 py-4 text-center tracking-[1em] text-sm outline-none transition-all ${settings.theme === 'dark' ? 'bg-black/40 border-white/10 text-white' : 'bg-gray-100 border-gray-200'} ${isAdmin ? 'border-green-500 ring-4 ring-green-500/10' : 'focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10'}`}
            />
          </div>

          {isAdmin && (
            <div className="pt-4 border-t border-white/10 space-y-4 animate-in slide-in-from-bottom-4">
              <button 
                onClick={downloadVoxaStandalone}
                className="w-full flex items-center gap-4 p-4 bg-emerald-600/10 border border-emerald-500/30 text-emerald-500 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all group"
              >
                <Download size={20} className="group-hover:bounce" />
                <div className="text-right flex-1">
                  <div className="text-[10px] font-black uppercase">تحميل النسخة المحمولة (Baked AI)</div>
                  <div className="text-[8px] opacity-60 uppercase">المفتاح الحالي سيتم حقنه داخل الملف للعمل أوفلاين</div>
                </div>
              </button>
              
              <button 
                onClick={() => { if(confirm("حذف كافة البيانات؟")) onReset(); }} 
                className="w-full flex items-center justify-center gap-3 bg-red-600/5 text-red-500 py-4 rounded-xl text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition-all border border-red-500/10"
              >
                <Trash2 size={16} /> إعادة ضبط المصنع
              </button>
            </div>
          )}
          
          {statusMsg && (
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center gap-3 text-indigo-400">
              <Zap size={14} className="animate-pulse" />
              <span className="text-[9px] font-bold uppercase">{statusMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
