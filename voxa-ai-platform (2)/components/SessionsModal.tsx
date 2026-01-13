
import React from 'react';
import { ChatSession } from '../types';
import { X, MessageSquare, Trash2, Plus, Clock, ChevronRight } from 'lucide-react';

interface SessionsModalProps {
  sessions: ChatSession[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNewChat: () => void;
  onClose: () => void;
}

const SessionsModal: React.FC<SessionsModalProps> = ({ 
  sessions, activeId, onSelect, onDelete, onNewChat, onClose 
}) => {
  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-start p-0 md:p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md h-full md:h-[90vh] bg-[#0a0f1d] border-r md:border border-white/10 md:rounded-[2.5rem] flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 flex items-center justify-center border border-indigo-500/30">
              <MessageSquare size={20} className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase italic tracking-tighter">المحادثات السابقة</h2>
              <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">{sessions.length} جلسة نشطة</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-gray-500 transition-colors"><X size={24} /></button>
        </div>

        <div className="p-4 border-b border-white/5">
          <button 
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-3 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.5rem] font-black text-xs uppercase shadow-xl transition-all active:scale-95"
          >
            <Plus size={18} /> بدء دردشة جديدة
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {sessions.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-20 space-y-4">
              <MessageSquare size={48} />
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">لا يوجد سجل محادثات</p>
            </div>
          ) : (
            sessions.map((session) => (
              <div 
                key={session.id}
                className={`group relative flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                  activeId === session.id 
                  ? 'bg-indigo-600 border-transparent shadow-lg shadow-indigo-600/20' 
                  : 'bg-white/5 border-white/5 hover:bg-white/10'
                }`}
                onClick={() => onSelect(session.id)}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${activeId === session.id ? 'bg-white/20' : 'bg-indigo-500/10'}`}>
                  <MessageSquare size={18} className={activeId === session.id ? 'text-white' : 'text-indigo-400'} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className={`text-[11px] font-black truncate uppercase ${activeId === session.id ? 'text-white' : 'text-gray-200'}`}>
                    {session.name || 'محادثة جديدة'}
                  </h3>
                  <div className={`flex items-center gap-2 mt-1 text-[8px] font-bold uppercase tracking-widest ${activeId === session.id ? 'text-white/60' : 'text-gray-500'}`}>
                    <Clock size={10} />
                    {new Date(session.timestamp).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(session.id); }}
                    className="p-2.5 rounded-xl bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white transition-all shadow-lg"
                    title="حذف المحادثة"
                  >
                    <Trash2 size={16} />
                  </button>
                  <ChevronRight size={18} className={activeId === session.id ? 'text-white/40' : 'text-gray-600'} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-white/5 border-t border-white/5 text-center">
          <p className="text-[7px] font-black text-gray-600 uppercase tracking-[0.5em]">Voxa Cloud Sync Active</p>
        </div>
      </div>
    </div>
  );
};

export default SessionsModal;
