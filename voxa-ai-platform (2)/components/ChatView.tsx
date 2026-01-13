
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, ProjectStatus, VoxaModel, AppView, AppSettings } from '../types';
import { 
  Zap, Image as ImageIcon, X, 
  Copy, Check, Volume2, VolumeX,
  BrainCircuit, Code2, Loader2, Rocket, PlayCircle, Mic, MicOff,
  Skull, Flame, ShieldCheck, Terminal, Cpu, Info, ShieldAlert,
  Search, Workflow
} from 'lucide-react';
// Removed non-existent export voxaGenerateSpeech

interface ChatViewProps {
  messages: Message[];
  onSendMessage: (text: string, imageData?: { data: string, mimeType: string }) => void;
  status: ProjectStatus;
  lang: 'ar' | 'en';
  theme: 'dark' | 'light';
  activeModel: VoxaModel;
  setView?: (view: AppView) => void;
  setSelectedModel?: (model: VoxaModel) => void;
  settings: AppSettings;
}

const ChatView: React.FC<ChatViewProps> = ({ 
  messages, onSendMessage, status, lang, theme, activeModel,
  setView, setSelectedModel, settings
}) => {
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ data: string, mimeType: string, preview: string } | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, status]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = lang === 'ar' ? 'ar-SA' : 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + ' ' + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [lang]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!input.trim() && !selectedImage) || status !== ProjectStatus.IDLE) return;
    
    onSendMessage(input, selectedImage ? { data: selectedImage.data, mimeType: selectedImage.mimeType } : undefined);
    setInput('');
    setSelectedImage(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage({
          data: (reader.result as string).split(',')[1],
          mimeType: file.type,
          preview: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const modelIcons = {
    prime: <BrainCircuit size={32} className="text-indigo-400" />,
    code: <Code2 size={32} className="text-blue-400" />,
    forge: <Rocket size={32} className="text-emerald-400" />,
    impossible: <Skull size={32} className="text-red-600" />
  };

  const renderContent = (msg: Message, msgIndex: number) => {
    if (msg.type === 'image' && msg.mediaUrl) {
      return (
        <div className="space-y-4">
          <div className="rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl max-w-sm">
            <img src={msg.mediaUrl} className="w-full h-auto" alt="AI Generation" />
          </div>
          {msg.content && <p className="text-[14px] leading-relaxed font-medium">{msg.content}</p>}
        </div>
      );
    }
    
    const parts = msg.content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const code = part.replace(/```(\w+)?\n?/, '').replace(/```$/, '');
        const language = part.match(/```(\w+)/)?.[1] || 'logic';
        return (
          <div key={i} className="my-4 rounded-2xl overflow-hidden border border-white/10 bg-black/60 font-mono text-[11px] shadow-2xl">
            <div className="bg-white/5 px-5 py-2.5 flex justify-between items-center border-b border-white/5">
              <div className="flex items-center gap-2">
                 <Terminal size={12} className="text-indigo-400" />
                 <span className="text-indigo-300 font-black uppercase tracking-widest">{language}</span>
              </div>
              <button onClick={() => navigator.clipboard.writeText(code)} className="text-gray-500 hover:text-white transition-all"><Copy size={14} /></button>
            </div>
            <pre className="p-5 overflow-x-auto"><code className="text-indigo-100/90 leading-relaxed">{code}</code></pre>
          </div>
        );
      }
      return <p key={i} className="mb-3 last:mb-0 leading-relaxed text-[15px] font-medium whitespace-pre-wrap">{part}</p>;
    });
  };

  return (
    <div className="flex flex-col h-full bg-transparent overflow-hidden relative">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 md:px-12 lg:px-40 space-y-6 custom-scrollbar pb-32">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-5 animate-in fade-in zoom-in-95">
            <div className="relative scale-90">
              <div className="absolute inset-0 bg-indigo-500/20 blur-[60px] rounded-full animate-pulse" />
              <div className="relative w-24 h-24 rounded-[2.2rem] bg-[#0a0f1d] border-2 border-indigo-500/50 flex items-center justify-center shadow-[0_0_50px_rgba(79,70,229,0.3)] transition-transform hover:scale-110">
                {modelIcons[activeModel]}
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex flex-col items-center">
                <span className="px-4 py-1.5 rounded-full bg-indigo-600/10 border border-indigo-500/20 text-[9px] font-black uppercase tracking-[0.4em] text-indigo-400 mb-3">النظام النشط: VOXA-{activeModel.toUpperCase()}</span>
                <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white leading-tight">VOXA OS V7.5</h2>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-3 text-white/40 max-w-sm leading-relaxed">بوابة الذكاء الاصطناعي الفائق. جاهز للتفكير العميق وتصنيع الواقع الرقمي.</p>
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-3`}>
            <div className={`p-5 rounded-[2.2rem] max-w-[85%] border shadow-2xl relative transition-all ${
              msg.role === 'user' ? 'bg-indigo-600 text-white border-transparent shadow-indigo-500/20' : 'bg-[#0a0f1d] text-white border-white/10'
            }`}>
              {renderContent(msg, i)}
              {msg.role === 'assistant' && (
                 <div className="absolute -bottom-2 -left-2 w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg border border-white/20 scale-75">
                   <Cpu size={12} className="text-white" />
                 </div>
              )}
            </div>
          </div>
        ))}

        {status !== ProjectStatus.IDLE && (
          <div className="flex justify-start animate-in fade-in slide-in-from-left-4 pb-12">
            <div className="p-4 rounded-[1.8rem] flex flex-col gap-3 bg-[#0a0f1d] border border-indigo-500/30 shadow-[0_0_40px_rgba(79,70,229,0.2)] max-w-sm">
              <div className="flex items-center gap-3">
                 <div className="relative">
                   <div className="absolute inset-0 bg-indigo-500/50 blur-xl animate-pulse rounded-full" />
                   <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                      <Workflow className="animate-spin text-indigo-500" size={16} />
                   </div>
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[9px] font-black uppercase tracking-widest text-white">
                      {status === ProjectStatus.PLANNING ? 'تحليل معماري...' : 'توليد الشفرة...'}
                   </span>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>

      {/* COMPACT INPUT AREA - LOWERED AND SMALLER */}
      <div className="px-4 pt-3 pb-8 bg-[#020617]/95 backdrop-blur-3xl border-t border-white/5 absolute bottom-0 left-0 right-0 z-[50]">
        <form onSubmit={handleSendMessage} className="max-w-2xl mx-auto">
          {selectedImage && (
            <div className="flex items-center gap-3 p-2 bg-indigo-500/5 border border-indigo-500/20 rounded-xl mb-2 animate-in slide-in-from-bottom-2">
              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-white/10 shadow-xl group">
                <img src={selectedImage.preview} className="w-full h-full object-cover" />
                <button type="button" onClick={() => setSelectedImage(null)} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"><X size={14}/></button>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-black uppercase tracking-widest text-indigo-400">الرؤية نشطة</span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 bg-[#0a0f1d] border border-white/10 rounded-[1.2rem] px-3 py-1.5 focus-within:border-indigo-500/50 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all shadow-xl group relative">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="p-1.5 text-gray-500 hover:text-indigo-400 transition-colors hover:bg-white/5 rounded-full"><ImageIcon size={16} /></button>
            <button 
              type="button" 
              onClick={toggleListening} 
              className={`p-1.5 rounded-full transition-all ${isListening ? 'bg-red-600 text-white animate-pulse' : 'text-gray-500 hover:text-indigo-400 hover:bg-white/5'}`}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            <input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              placeholder={activeModel === 'forge' ? "أمر تصنيع..." : "اكتب لـ VOXA..."}
              className="flex-1 bg-transparent py-1.5 text-[13px] font-bold outline-none placeholder:text-white/10" 
            />
            <button type="submit" disabled={(!input.trim() && !selectedImage) || status !== ProjectStatus.IDLE} className="p-2 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-500 transition-all active:scale-95 disabled:opacity-10">
              <Zap size={18} fill="white" className={status !== ProjectStatus.IDLE ? 'animate-spin' : ''} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatView;
