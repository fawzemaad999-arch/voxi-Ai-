
import React, { useState, useCallback, useEffect } from 'react';
import { AppView, Message, ProjectStatus, ChatSession, VoxaModel, ProjectData, AppSettings } from './types';
import ChatView from './components/ChatView';
import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import TestingView from './components/TestingView';
import PublishModal from './components/PublishModal';
import SettingsModal from './components/SettingsModal';
import SessionsModal from './components/SessionsModal';
// Removed non-existent export voxaGenerateImage
import { voxaChat, voxaSynthesizer, voxaRefiner, getApiKey } from './services/geminiService';
import { 
  Cpu, Menu, Plus, X,
  BrainCircuit, Code2, Rocket, Play, Send, Zap,
  Skull, Settings, ChevronDown, Check, Activity,
  Share2, ShieldAlert, Key, Sparkles, Package, Users
} from 'lucide-react';

const App: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState<ProjectStatus>(ProjectStatus.IDLE);
  const [view, setView] = useState<AppView>(AppView.CHAT);
  const [selectedModel, setSelectedModel] = useState<VoxaModel>('prime');
  const [showSettings, setShowSettings] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [showSessions, setShowSessions] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [keyError, setKeyError] = useState(false);
  
  const [settings, setSettings] = useState<AppSettings>({
    language: 'ar',
    isMaxPower: false,
    micEnabled: true,
    theme: 'dark'
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('voxa_user');
    if (savedUser) { setCurrentUser(savedUser); setIsLoggedIn(true); }
    const savedSessions = localStorage.getItem('voxa_sessions_v9');
    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      if (parsed.length > 0) setActiveSessionId(parsed[0].id);
    }
    const savedSettings = localStorage.getItem('voxa_settings');
    if (savedSettings) setSettings(JSON.parse(savedSettings));

    if (!getApiKey()) setKeyError(true);
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('voxa_sessions_v9', JSON.stringify(sessions));
    }
  }, [sessions]);

  const handleKeyActivation = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      setKeyError(false);
      window.location.reload();
    }
  };

  const handleSendMessage = useCallback(async (text: string, imageData?: { data: string, mimeType: string }) => {
    if(!text.trim() && !imageData) return;

    let targetId = activeSessionId;
    if(!targetId) {
      targetId = Date.now().toString();
      const newS: ChatSession = { id: targetId, name: text.substring(0, 30), messages: [], timestamp: Date.now(), model: selectedModel };
      setSessions(prev => [newS, ...prev]);
      setActiveSessionId(targetId);
    }

    const currentSess = sessions.find(s => s.id === targetId);
    const updatedMessages = [...(currentSess?.messages || []), { role: 'user', content: text, type: imageData ? 'image' : 'text', mediaUrl: imageData ? `data:${imageData.mimeType};base64,${imageData.data}` : undefined } as Message];
    
    setSessions(prev => prev.map(s => s.id === targetId ? { ...s, messages: updatedMessages } : s));
    setStatus(ProjectStatus.PLANNING);

    try {
      const lowerText = text.toLowerCase();
      const hasExistingProject = !!currentSess?.project;
      const isProjectModel = selectedModel === 'forge' || selectedModel === 'impossible';
      
      // منطق ذكي: إذا كان هناك مشروع وموديل تصنيع، أي رسالة تعتبر تعديل تلقائي
      const shouldRefine = hasExistingProject && isProjectModel;
      const shouldCreate = !hasExistingProject && isProjectModel && (lowerText.includes('اصنع') || lowerText.includes('برمج') || lowerText.includes('build') || lowerText.includes('make') || lowerText.length > 20);

      if (shouldRefine || shouldCreate) {
        setStatus(ProjectStatus.CODING);
        
        let project: ProjectData;
        let assistantMessage = "";

        if (shouldRefine && currentSess?.project) {
          project = await voxaRefiner(text, currentSess.project, selectedModel, imageData);
          assistantMessage = settings.language === 'ar' 
            ? `⚡ تم تحديث النظام بنجاح. تم دمج التعديلات الجديدة في "${project.name}".` 
            : `⚡ System updated. Modifications integrated into "${project.name}".`;
        } else {
          project = await voxaSynthesizer(text, selectedModel, settings.isMaxPower, imageData);
          assistantMessage = settings.language === 'ar'
            ? `🚀 تم تصنيع "${project.name}" بنجاح. المحرك جاهز للتشغيل.`
            : `🚀 "${project.name}" synthesized successfully. Engine ready.`;
        }

        setSessions(prev => prev.map(s => s.id === targetId ? { 
          ...s, 
          project, 
          messages: [...s.messages, { role: 'assistant', content: assistantMessage, type: 'text' }] 
        } : s));
        
        // الانتقال للمعاينة تلقائياً عند الإنشاء أول مرة فقط أو التبديل يدوياً
        if (!hasExistingProject) setView(AppView.TESTING);
        
      } else {
        // محادثة عادية
        const response = await voxaChat(updatedMessages as any, selectedModel, settings.isMaxPower, imageData);
        setSessions(prev => prev.map(s => s.id === targetId ? { ...s, messages: [...s.messages, { role: 'assistant', content: response, type: 'text' }] } : s));
      }
      setStatus(ProjectStatus.IDLE);
    } catch (e: any) {
      if (e.message === "INVALID_KEY") setKeyError(true);
      const errMsg = settings.language === 'ar' ? "فشل الاتصال بالنواة. يرجى المحاولة لاحقاً." : "Core connection failed. Please retry.";
      setSessions(prev => prev.map(s => s.id === targetId ? { ...s, messages: [...s.messages, { role: 'assistant', content: errMsg, type: 'text' }] } : s));
      setStatus(ProjectStatus.IDLE);
    }
  }, [activeSessionId, selectedModel, sessions, settings.isMaxPower, settings.language]);

  const deleteSession = (id: string) => {
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    localStorage.setItem('voxa_sessions_v9', JSON.stringify(updated));
    if (activeSessionId === id) {
      setActiveSessionId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const createNewChat = () => {
    setActiveSessionId(null);
    setView(AppView.CHAT);
    setShowSessions(false);
  };

  const models: { id: VoxaModel, icon: any, label: string, color: string }[] = [
    { id: 'prime', icon: <BrainCircuit size={16} />, label: 'Prime', color: 'text-indigo-400' },
    { id: 'code', icon: <Code2 size={16} />, label: 'Code', color: 'text-blue-400' },
    { id: 'forge', icon: <Rocket size={16} />, label: 'Forge', color: 'text-emerald-400' },
    { id: 'impossible', icon: <Skull size={16} />, label: 'Impossible', color: 'text-red-500' }
  ];

  const activeProject = sessions.find(s => s.id === activeSessionId)?.project;

  if (isInitializing) return <SplashScreen onComplete={() => setIsInitializing(false)} />;
  if (!isLoggedIn) return <LoginScreen onLogin={(u) => { setCurrentUser(u); setIsLoggedIn(true); localStorage.setItem('voxa_user', u); }} lang={settings.language} />;

  return (
    <div className={`flex flex-col h-screen w-screen bg-[#020617] text-white font-sans ${settings.language === 'ar' ? 'rtl' : 'ltr'}`}>
      
      {keyError && (
        <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0a0f1d] border border-red-500/30 rounded-[2.5rem] p-8 text-center space-y-6 shadow-2xl">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto"><ShieldAlert className="text-red-500" size={40} /></div>
            <h2 className="text-2xl font-black uppercase tracking-tighter">النواة غير مفعلة</h2>
            <p className="text-gray-400 text-sm leading-relaxed">لم يتم العثور على مفتاح API صالح. النسخة المستقلة تتطلب تفعيل النواة للوصول إلى ذكاء Gemini.</p>
            <button onClick={handleKeyActivation} className="w-full bg-indigo-600 hover:bg-indigo-500 py-4 rounded-2xl font-black uppercase flex items-center justify-center gap-3 transition-all"><Key size={20} /> تفعيل النواة الآن</button>
          </div>
        </div>
      )}

      {showSettings && (
        <SettingsModal 
          settings={settings}
          updateSettings={(newS) => {
            setSettings(p => {
              const updated = { ...p, ...newS };
              localStorage.setItem('voxa_settings', JSON.stringify(updated));
              return updated;
            });
          }}
          onClose={() => setShowSettings(false)}
          currentProject={activeProject}
          onReset={() => { localStorage.clear(); window.location.reload(); }}
        />
      )}

      {showSessions && (
        <SessionsModal 
          sessions={sessions}
          activeId={activeSessionId}
          onSelect={(id) => { setActiveSessionId(id); setShowSessions(false); setView(AppView.CHAT); }}
          onDelete={deleteSession}
          onNewChat={createNewChat}
          onClose={() => setShowSessions(false)}
        />
      )}

      {showPublish && activeProject && (
        <PublishModal 
          project={activeProject} 
          onClose={() => setShowPublish(false)} 
          onUpdateBranding={(name, icon) => {
            setSessions(prev => prev.map(s => s.id === activeSessionId && s.project ? { ...s, project: { ...s.project, appName: name, icon } } : s));
          }}
        />
      )}

      <header className="h-16 border-b px-4 flex items-center justify-between shrink-0 bg-[#020617]/95 border-white/5 z-[100] backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button onClick={() => setShowSessions(true)} className="p-2.5 rounded-2xl bg-white/5 text-indigo-400 hover:bg-white/10 transition-all border border-white/5 shadow-lg group">
            <Users size={20} className="group-hover:scale-110 transition-transform" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)]"><Cpu size={18} className="text-white" /></div>
            <span className="text-xl font-black italic tracking-tighter uppercase">VOXA</span>
          </div>

          <div className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-2xl border border-white/5">
            {models.map(m => (
              <button
                key={m.id}
                onClick={() => setSelectedModel(m.id)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  selectedModel === m.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {m.icon} {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {settings.isMaxPower && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full">
              <Sparkles size={12} className="text-orange-500 animate-pulse" />
              <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest">MAX POWER ACTIVE</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            {view === AppView.TESTING && (
              <button onClick={() => setShowPublish(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase shadow-lg hover:bg-emerald-500 transition-all">
                <Package size={14} /> تصدير اللعبة
              </button>
            )}
            
            <button onClick={() => setView(view === AppView.CHAT ? AppView.TESTING : AppView.CHAT)} disabled={!activeProject} className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase disabled:opacity-20 shadow-lg hover:bg-indigo-500 transition-all">
              {view === AppView.CHAT ? <Play size={14} /> : <Send size={14} />} {view === AppView.CHAT ? 'إطلاق المشروع' : 'العودة للدردشة'}
            </button>
          </div>
          
          <button onClick={() => setShowSettings(true)} className="p-3 rounded-2xl bg-white/5 text-gray-400 hover:bg-white/10 transition-all border border-white/5"><Settings size={18} /></button>
        </div>
      </header>

      {/* Model Selector Mobile */}
      <div className="md:hidden flex overflow-x-auto gap-2 p-3 bg-[#020617] border-b border-white/5 custom-scrollbar">
        {models.map(m => (
          <button
            key={m.id}
            onClick={() => setSelectedModel(m.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
              selectedModel === m.id ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/5 text-gray-500'
            }`}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      <main className="flex-1 relative overflow-hidden">
        {view === AppView.CHAT ? (
          <ChatView 
            messages={sessions.find(s => s.id === activeSessionId)?.messages || []} 
            onSendMessage={handleSendMessage} 
            status={status} 
            lang={settings.language} 
            theme={settings.theme} 
            activeModel={selectedModel}
            settings={settings}
          />
        ) : (
          <TestingView 
            project={activeProject}
            device={previewDevice} setPreviewDevice={setPreviewDevice}
            showCode={false} onCloseCode={() => {}}
            isFullscreen={isFullscreen} onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
          />
        )}
      </main>
    </div>
  );
};

export default App;
