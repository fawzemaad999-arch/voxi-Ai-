
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ProjectData } from '../types';
import { RefreshCcw, Smartphone, Monitor, Zap, FileCode, X, AlertTriangle, Maximize2, Minimize2, Loader2 } from 'lucide-react';

interface TestingViewProps {
  project?: ProjectData;
  device: 'mobile' | 'desktop';
  setPreviewDevice: (device: 'mobile' | 'desktop') => void;
  showCode: boolean;
  onCloseCode: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const TestingView: React.FC<TestingViewProps> = ({ 
  project, device, setPreviewDevice, showCode, onCloseCode, isFullscreen, onToggleFullscreen 
}) => {
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (project?.files && project.files.length > 0 && !selectedFilePath) {
      setSelectedFilePath(project.files[0].path);
    }
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [project, refreshKey]);

  const combinedCode = useMemo(() => {
    if (!project || !project.files || project.files.length === 0) {
      return '<html><body style="background:#020617;color:#fff;display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;"><h2>INITIALIZING VOXA QUANTUM ENGINE...</h2></body></html>';
    }

    const htmlFile = project.files.find(f => f.path.toLowerCase().endsWith('.html')) || { content: '' };
    const cssFiles = project.files.filter(f => f.path.toLowerCase().endsWith('.css')).map(f => `<style>${f.content}</style>`).join('\n');
    const jsFiles = project.files.filter(f => f.path.toLowerCase().endsWith('.js')).map(f => f.content).join('\n');

    return `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, viewport-fit=cover">
          <script src="https://cdn.tailwindcss.com"></script>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/cannon.js/0.6.2/cannon.min.js"></script>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
            body, html { 
              width: 100%; height: 100%; 
              background: #020617;
              color: white; 
              overflow: hidden; 
              font-family: system-ui, -apple-system, sans-serif; 
            }
            #canvas-container { 
              position: fixed; inset: 0; z-index: 1; 
              background: radial-gradient(circle at center, #0f172a 0%, #020617 100%);
            }
            #ui-layer { 
              position: relative; 
              z-index: 10; 
              width: 100%; height: 100%; 
              pointer-events: none; 
            }
            #ui-layer > * { pointer-events: auto; }
            .voxa-error-overlay {
              position: fixed; inset: 0; z-index: 9999;
              background: rgba(0,0,0,0.9);
              display: flex; flex-direction: column; align-items: center; justify-content: center;
              padding: 2rem; text-align: center;
            }
            ${cssFiles}
          </style>
        </head>
        <body>
          <div id="canvas-container"></div>
          <div id="ui-layer">
            ${htmlFile.content || '<div class="h-full flex items-center justify-center"><h1 class="text-2xl font-black opacity-20 uppercase tracking-widest">Voxa Game Active</h1></div>'}
          </div>
          
          <script>
            window.onerror = function(msg, url, line) {
              window.parent.postMessage({ type: 'error', message: msg + ' (Line: ' + line + ')' }, '*');
              return false;
            };

            const VOXA_ENGINE = {
              init: function() {
                try {
                  console.log("VOXA ENGINE V2: Initializing project...");
                  ${jsFiles}
                } catch (err) {
                  console.error("Critical Engine Error:", err);
                  window.parent.postMessage({ type: 'error', message: err.message }, '*');
                }
              }
            };

            if (document.readyState === 'complete') VOXA_ENGINE.init();
            else window.addEventListener('load', VOXA_ENGINE.init);
            
            window.addEventListener('resize', () => {
              window.parent.postMessage({ type: 'resize' }, '*');
            });
          </script>
        </body>
      </html>
    `;
  }, [project, refreshKey]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'error') {
        setRuntimeError(event.data.message);
        setIsLoading(false);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  if (!project) return null;

  return (
    <div className={`h-full w-full flex bg-[#020617] overflow-hidden transition-all duration-700 ${isFullscreen ? 'fixed inset-0 z-[2000] bg-black' : ''}`}>
      {!isFullscreen && (
        <div className={`h-full bg-[#030712] border-r border-white/5 transition-all duration-500 flex flex-col z-40 ${showCode ? 'w-[300px]' : 'w-0 opacity-0 pointer-events-none'}`}>
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Project Files</span>
            <button onClick={onCloseCode} className="p-1.5 hover:bg-white/5 rounded-lg text-gray-500"><X size={18}/></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {project.files.map(file => (
              <button key={file.path} onClick={() => setSelectedFilePath(file.path)} className={`w-full flex items-center gap-3 p-4 rounded-xl text-left transition-all border ${selectedFilePath === file.path ? 'bg-indigo-600 border-transparent shadow-lg scale-[1.02]' : 'text-gray-500 border-white/5 hover:bg-white/5'}`}>
                <FileCode size={14} />
                <span className="text-[10px] font-bold truncate flex-1 uppercase tracking-tighter">{file.path}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={`flex-1 flex flex-col items-center relative overflow-hidden ${isFullscreen ? 'p-0' : 'p-6'}`}>
        <div className={`transition-all z-[2100] ${isFullscreen ? 'absolute top-6 left-1/2 -translate-x-1/2 opacity-0 hover:opacity-100 scale-90' : 'relative flex mb-4'}`}>
          <div className="flex items-center gap-3 bg-[#0a0f1d]/90 backdrop-blur-3xl border border-white/10 p-2.5 rounded-2xl shadow-2xl">
            <div className="flex gap-1.5 bg-black/40 p-1 rounded-xl">
              <button onClick={() => setPreviewDevice('mobile')} className={`p-2 rounded-lg transition-all ${device === 'mobile' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-white'}`}><Smartphone size={18} /></button>
              <button onClick={() => setPreviewDevice('desktop')} className={`p-2 rounded-lg transition-all ${device === 'desktop' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-white'}`}><Monitor size={18} /></button>
            </div>
            <button onClick={() => { setRefreshKey(k => k + 1); setRuntimeError(null); setIsLoading(true); }} className="p-2 text-gray-500 hover:text-white transition-colors">
              <RefreshCcw size={18} className={isLoading ? 'animate-spin' : ''} />
            </button>
            <button onClick={onToggleFullscreen} className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase shadow-lg transition-all ${isFullscreen ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white'}`}>
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />} 
              {isFullscreen ? 'الخروج' : 'إطلاق الواقع'}
            </button>
          </div>
        </div>

        {runtimeError && (
          <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[2200] w-full max-w-md bg-red-600/95 backdrop-blur-xl p-6 rounded-[2rem] border border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.3)] flex flex-col items-center gap-4 animate-in slide-in-from-top-4">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
              <AlertTriangle className="text-white" size={24} />
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/60 mb-1">خطأ في النواة (Kernel Error)</p>
              <p className="text-[13px] font-bold text-white leading-relaxed">{runtimeError}</p>
            </div>
            <div className="flex gap-2 w-full">
               <button onClick={() => { setRefreshKey(k => k + 1); setRuntimeError(null); }} className="flex-1 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase transition-all">إعادة محاولة</button>
               <button onClick={() => setRuntimeError(null)} className="flex-1 py-3 bg-red-500 hover:bg-red-400 rounded-xl text-[10px] font-black uppercase transition-all">تجاهل</button>
            </div>
          </div>
        )}

        <div className="flex-1 w-full flex items-center justify-center">
          <div className={`transition-all duration-700 overflow-hidden relative shadow-2xl bg-[#020617] ${
            isFullscreen ? 'w-screen h-screen rounded-none' : device === 'mobile' ? 'w-[360px] h-[740px] rounded-[3rem] border-[12px] border-gray-900' : 'w-full h-full rounded-[2.5rem] border border-white/10'
          }`}>
            {isLoading && !runtimeError && (
              <div className="absolute inset-0 z-50 bg-[#020617] flex flex-col items-center justify-center gap-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-indigo-500/30 blur-3xl rounded-full animate-pulse" />
                  <Loader2 className="text-indigo-500 animate-spin relative z-10" size={56} />
                </div>
                <div className="text-center space-y-2">
                  <span className="text-[11px] font-black text-white uppercase tracking-[0.5em] block">LEGENDARY ENGINE V2</span>
                  <span className="text-[8px] font-bold text-indigo-400 uppercase tracking-[0.3em] animate-pulse">Igniting Quantum Core...</span>
                </div>
              </div>
            )}
            <iframe 
              ref={iframeRef} 
              key={refreshKey} 
              srcDoc={combinedCode} 
              className="w-full h-full border-none" 
              sandbox="allow-scripts allow-forms allow-modals allow-pointer-lock allow-same-origin" 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestingView;
