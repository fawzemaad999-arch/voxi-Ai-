
import React from 'react';
import { ProjectData } from '../types';
import { X, Copy, Check, Download, Shield, Zap, Globe, Github } from 'lucide-react';

interface PopUpWebsiteProps {
  project?: ProjectData;
  onClose: () => void;
}

const PopUpWebsite: React.FC<PopUpWebsiteProps> = ({ project, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!project || !project.website) {
    return (
      <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6 backdrop-blur-xl">
        <div className="bg-gray-900 border border-gray-800 p-8 rounded-3xl text-center max-w-md">
          <Globe size={48} className="mx-auto mb-4 text-gray-500" />
          <h3 className="text-xl font-bold mb-2">Website Not Ready</h3>
          <p className="text-gray-400 mb-6">Synthesis in progress or missing configuration.</p>
          <button onClick={onClose} className="bg-indigo-600 px-8 py-3 rounded-xl font-bold w-full">Back</button>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const themeClasses = {
    dark: 'bg-black text-white',
    light: 'bg-white text-gray-900',
    neon: 'bg-[#050010] text-[#00f2ff]'
  };

  const accentColor = project.website.theme === 'neon' ? 'text-indigo-400' : 'text-indigo-600';
  const benefits = project.website.benefits || [];

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col overflow-y-auto">
      <div className={`flex-1 ${themeClasses[project.website.theme]}`}>
        <nav className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {project.icon && <img src={project.icon} className="w-10 h-10 rounded-xl" />}
            <div className="text-2xl font-black tracking-tighter uppercase">{project.appName || project.name}</div>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={handleCopy} className="text-xs opacity-50 hover:opacity-100 flex items-center gap-1">
                {copied ? <Check size={14} /> : <Copy size={14} />} Link
             </button>
             <button onClick={onClose} className="p-2 bg-white/5 rounded-full"><X size={20} /></button>
          </div>
        </nav>

        <section className="max-w-7xl mx-auto px-6 py-32 text-center">
          <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[1] italic tracking-tighter">{project.website.heroHeadline}</h1>
          <p className="text-xl opacity-70 max-w-3xl mx-auto mb-12">{project.website.heroSubheadline}</p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <button className="w-full md:w-auto bg-indigo-600 text-white px-12 py-6 rounded-[2rem] font-black text-xl shadow-2xl">
              GET STARTED
            </button>
            <button className="w-full md:w-auto bg-white/5 border border-white/10 text-white px-12 py-6 rounded-[2rem] font-black text-xl">
              LEARN MORE
            </button>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-24 border-t border-white/10">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
             {benefits.map((benefit, i) => (
               <div key={i}>
                 <div className="w-12 h-12 bg-indigo-600/20 rounded-xl flex items-center justify-center mb-6">
                    <Zap className="text-indigo-500" size={24} />
                 </div>
                 <h3 className="text-3xl font-bold mb-4">{benefit.title}</h3>
                 <p className="opacity-60 text-lg leading-relaxed">{benefit.description}</p>
               </div>
             ))}
           </div>
        </section>

        <footer className="py-24 border-t border-white/10 text-center">
           <div className="opacity-30 text-xs font-black uppercase tracking-[0.4em]">
              &copy; {new Date().getFullYear()} {project.appName || project.name} • Official Application
           </div>
        </footer>
      </div>
    </div>
  );
};

export default PopUpWebsite;
