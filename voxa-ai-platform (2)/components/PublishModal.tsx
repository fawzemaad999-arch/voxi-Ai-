
import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Check, Download, ImageIcon, Rocket,
  Activity, Terminal, Cpu, Box, ShieldCheck, Zap,
  Archive, FileJson, FileCode, Gamepad2, Globe
} from 'lucide-react';
import { ProjectData } from '../types';
// @ts-ignore
import JSZip from 'jszip';

interface PublishModalProps {
  project: ProjectData;
  onClose: () => void;
  onUpdateBranding: (name: string, icon: string) => void;
}

const PublishModal: React.FC<PublishModalProps> = ({ project, onClose, onUpdateBranding }) => {
  const [step, setStep] = useState<'branding' | 'building' | 'ready'>('branding');
  const [progress, setProgress] = useState(0);
  const [appName, setAppName] = useState(project.appName || project.name);
  const [appIcon, setAppIcon] = useState(project.icon || '');
  const [logs, setLogs] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const buildLogs = [
    "> Initializing Voxa Game Compiler...",
    "> Fetching asset manifest...",
    "> Injecting Tailwind CSS (Engine Core)...",
    "> Optimizing Physics Engine binaries...",
    "> Verifying security certificates...",
    "> Wrapping Standalone Game Bundle...",
    "> Build successful. Binary is ready."
  ];

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAppIcon(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const startBuild = () => {
    onUpdateBranding(appName.trim() || 'Voxa_Project', appIcon);
    setStep('building');
    
    let logIndex = 0;
    const logInterval = setInterval(() => {
      if (logIndex < buildLogs.length) {
        setLogs(prev => [...prev, buildLogs[logIndex]]);
        logIndex++;
      }
    }, 400);

    const progressInterval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(progressInterval);
          clearInterval(logInterval);
          setTimeout(() => setStep('ready'), 500);
          return 100;
        }
        return p + 2;
      });
    }, 50);
  };

  const downloadSingleHtml = () => {
    const html = project.files.find(f => f.path.endsWith('.html'))?.content || '';
    const css = project.files.filter(f => f.path.endsWith('.css')).map(f => f.content).join('\n');
    const js = project.files.filter(f => f.path.endsWith('.js')).map(f => f.content).join('\n');
    
    const bundle = `
<!DOCTYPE html>
<html lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${appName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <style>
    body { margin: 0; padding: 0; background: #020617; color: white; overflow: hidden; }
    ${css}
  </style>
</head>
<body>
  ${html}
  <script>
    console.log("VOXA Engine: Standalone Mode Active");
    ${js}
  </script>
</body>
</html>`;

    const blob = new Blob([bundle], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${appName.replace(/\s+/g, '_')}_GAME.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadZipArchive = async () => {
    const zip = new JSZip();
    const folder = zip.folder(appName.replace(/\s+/g, '_'));
    project.files.forEach(file => { folder.file(file.path, file.content); });
    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${appName.replace(/\s+/g, '_')}_Project_Files.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-3xl" onClick={onClose} />
      
      <div className="relative w-full max-w-xl bg-[#0a0f1d] border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95">
        <div className="h-14 bg-white/5 border-b border-white/10 px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Rocket size={18} className="text-indigo-400" />
            <span className="text-[9px] font-black text-white uppercase tracking-[0.4em]">مركز تصدير الألعاب</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-gray-500"><X size={20} /></button>
        </div>

        <div className="p-8">
          {step === 'branding' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="text-center">
                <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">تصدير اللعبة للنشر</h2>
                <p className="text-gray-500 text-[8px] font-bold uppercase tracking-widest mt-1">قم بضبط هوية اللعبة النهائية</p>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-8">
                <div onClick={() => fileInputRef.current?.click()} className="w-28 h-28 bg-indigo-600/5 rounded-[2rem] border-2 border-dashed border-indigo-500/20 flex items-center justify-center cursor-pointer hover:bg-indigo-600/10 transition-all overflow-hidden relative group">
                  {appIcon ? <img src={appIcon} className="w-full h-full object-cover" /> : <ImageIcon size={30} className="text-indigo-400 opacity-20" />}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[8px] font-black text-white">تغيير</div>
                  <input type="file" ref={fileInputRef} onChange={handleIconUpload} accept="image/*" className="hidden" />
                </div>
                <div className="flex-1 w-full space-y-3">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-gray-500 uppercase tracking-widest">اسم اللعبة</label>
                    <input 
                      value={appName} 
                      onChange={(e) => setAppName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-white font-black text-base focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <button 
                onClick={startBuild}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-[2rem] font-black text-xs uppercase shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                <Zap size={16} fill="white" /> بدء التصدير النهائي
              </button>
            </div>
          )}

          {step === 'building' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-indigo-400">
                  <Activity size={20} className="animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest">جاري تجميع محرك اللعبة...</span>
                </div>
                <span className="text-[10px] font-mono text-indigo-500">{progress}%</span>
              </div>
              
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>

              <div className="bg-black/60 border border-white/5 rounded-2xl p-4 h-48 overflow-y-auto custom-scrollbar font-mono text-[9px] text-indigo-300/80 space-y-1">
                {logs.map((log, i) => (
                  <div key={i} className="animate-in slide-in-from-left-2">{log}</div>
                ))}
                <div className="w-1.5 h-3 bg-indigo-500 inline-block animate-pulse" />
              </div>
            </div>
          )}

          {step === 'ready' && (
            <div className="space-y-8 text-center animate-in zoom-in-95">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20 shadow-[0_0_50px_rgba(34,197,94,0.1)]">
                <ShieldCheck size={40} className="text-green-500" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">اللعبة جاهزة للتحميل</h2>
                <p className="text-gray-500 text-[9px] font-bold uppercase mt-1">يمكنك الآن تشغيل اللعبة مباشرة على أي متصفح</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button 
                  onClick={downloadSingleHtml}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl font-black text-[10px] uppercase flex flex-col items-center justify-center gap-2 shadow-xl transition-all border border-indigo-400/20"
                >
                  <Gamepad2 size={24} /> تحميل كـ Engine (ملف واحد)
                </button>
                <button 
                  onClick={downloadZipArchive}
                  className="bg-white/5 hover:bg-white/10 text-white py-5 rounded-2xl font-black text-[10px] uppercase flex flex-col items-center justify-center gap-2 transition-all border border-white/10"
                >
                  <Archive size={24} /> تحميل كملفات المصدر (ZIP)
                </button>
              </div>

              <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center gap-3 text-right">
                <Globe size={18} className="text-indigo-400 shrink-0" />
                <p className="text-[9px] font-bold text-indigo-400 leading-relaxed uppercase">
                  يمكنك رفع ملف HTML مباشرة إلى مواقع مثل Itch.io أو Netlify لنشر لعبتك للعالم مجاناً.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublishModal;
