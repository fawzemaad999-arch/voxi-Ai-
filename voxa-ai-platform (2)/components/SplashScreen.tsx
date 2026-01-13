
import React, { useEffect, useState } from 'react';
import { Cpu, Zap } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isShattered, setIsShattered] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    // توقيت الانفجار
    const t1 = setTimeout(() => setIsShattered(true), 600);
    // توقيت الانتقال للواجهة التالية
    const t2 = setTimeout(() => setIsFinishing(true), 2000);
    const t3 = setTimeout(() => onComplete(), 2300);
    
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[1000] bg-[#020617] flex items-center justify-center overflow-hidden transition-all duration-500 ${isFinishing ? 'opacity-0 scale-125' : 'opacity-100'}`}>
      
      {/* خلفية تقنية ثابتة */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* تأثير موجة الانفجار */}
      <div className={`absolute w-1 h-1 bg-indigo-500 rounded-full blur-xl transition-all duration-700 ease-out ${isShattered ? 'scale-[2000] opacity-0' : 'scale-0 opacity-100'}`} />

      <div className="relative w-96 h-96 flex items-center justify-center">
        
        {/* اسم التطبيق يظهر من قلب الانفجار */}
        <div className={`absolute transition-all duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)] ${isShattered ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-50 blur-xl'}`}>
          <div className="flex flex-col items-center">
            <h1 className="text-9xl font-black tracking-tighter text-white italic drop-shadow-[0_0_50px_rgba(99,102,241,0.8)]">VOXA</h1>
            <div className="flex items-center gap-2 mt-4">
              <div className="h-[2px] w-8 bg-indigo-600"></div>
              <p className="text-indigo-400 font-black uppercase tracking-[0.6em] text-[11px]">Neural OS v6.0</p>
              <div className="h-[2px] w-8 bg-indigo-600"></div>
            </div>
          </div>
        </div>

        {/* أيقونة اللوجو التي ستتحطم */}
        <div className={`relative w-32 h-32 transition-transform duration-300 ${isShattered ? 'scale-150' : 'scale-100'}`}>
          
          {/* قطع اللوجو المكسورة */}
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1">
            {[...Array(9)].map((_, i) => (
              <div 
                key={i}
                className={`w-full h-full bg-indigo-600 rounded-sm border border-white/20 transition-all duration-[1200ms] cubic-bezier(0.19, 1, 0.22, 1) ${
                  isShattered ? 'shatter-animation-' + i : 'opacity-100 translate-x-0 translate-y-0 rotate-0'
                }`}
              />
            ))}
          </div>

          {/* أيقونة المعالج في المنتصف قبل التحطم */}
          {!isShattered && (
            <div className="absolute inset-0 flex items-center justify-center text-white animate-pulse">
              <Cpu size={48} strokeWidth={1.5} />
            </div>
          )}
        </div>
      </div>

      <style>{`
        /* أنيميشن التحطم لكل قطعة باتجاه مختلف */
        .shatter-animation-0 { transform: translate(-300px, -300px) rotate(-180deg); opacity: 0; filter: blur(4px); }
        .shatter-animation-1 { transform: translate(0, -400px) rotate(90deg); opacity: 0; filter: blur(4px); }
        .shatter-animation-2 { transform: translate(300px, -300px) rotate(180deg); opacity: 0; filter: blur(4px); }
        .shatter-animation-3 { transform: translate(-400px, 0) rotate(-90deg); opacity: 0; filter: blur(4px); }
        .shatter-animation-4 { transform: translate(0, 0) scale(4); opacity: 0; filter: blur(20px); } /* القطعة الوسطى تنفجر للأمام */
        .shatter-animation-5 { transform: translate(400px, 0) rotate(90deg); opacity: 0; filter: blur(4px); }
        .shatter-animation-6 { transform: translate(-300px, 300px) rotate(-180deg); opacity: 0; filter: blur(4px); }
        .shatter-animation-7 { transform: translate(0, 400px) rotate(-90deg); opacity: 0; filter: blur(4px); }
        .shatter-animation-8 { transform: translate(300px, 300px) rotate(180deg); opacity: 0; filter: blur(4px); }
      `}</style>
    </div>
  );
};

export default SplashScreen;
