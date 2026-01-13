
import React from 'react';
import { AppView, ProjectStatus } from '../types';
import { 
  MessageSquare, 
  Play, 
  Cpu, 
  Database, 
  Layers
} from 'lucide-react';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  status: ProjectStatus;
  projectName: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, status, projectName }) => {
  const navItems = [
    { id: AppView.CHAT, icon: <MessageSquare size={20} />, label: 'Chat Engine' },
    { id: AppView.TESTING, icon: <Play size={20} />, label: 'Test & Run' },
  ];

  return (
    <aside className="w-64 bg-gray-900/50 border-r border-gray-800 flex flex-col h-full overflow-hidden">
      <div className="p-6 border-b border-gray-800 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center pulse-glow">
          <Cpu className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">VOXA</h1>
          <p className="text-[10px] text-indigo-400 font-mono tracking-widest uppercase">Kernel v4.0</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-500 uppercase px-3 mb-2 tracking-wider">Navigation</p>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              currentView === item.id 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
              : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
            }`}
          >
            {item.icon}
            <span className="font-medium">{item.label}</span>
          </button>
        ))}

        <div className="pt-6">
          <p className="text-xs font-semibold text-gray-500 uppercase px-3 mb-2 tracking-wider">Project Assets</p>
          <div className="space-y-1">
            <div className="flex items-center gap-3 px-4 py-2 text-sm text-gray-400">
              <Database size={16} />
              <span>Logic Clusters</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 text-sm text-gray-400">
              <Layers size={16} />
              <span>UI Components</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-gray-800 bg-gray-950/50">
        <div className="bg-gray-900 rounded-xl p-3 border border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Status</span>
            <div className={`w-2 h-2 rounded-full ${status === ProjectStatus.READY ? 'bg-green-500' : status === ProjectStatus.IDLE ? 'bg-gray-600' : 'bg-yellow-500 animate-pulse'}`} />
          </div>
          <p className="text-xs font-semibold truncate text-gray-200">{projectName || 'Unnamed Project'}</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
