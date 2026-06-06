import { Cpu } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#F2F2F2] dark:bg-[#0D0D0D] flex flex-col items-center justify-center z-50">
      <div className="relative flex items-center justify-center">
        <div className="absolute rounded-full"
          style={{ width: 80, height: 80, border: '1px solid rgba(155,40,60,0.3)', animation: 'spin 3s linear infinite' }} />
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)', boxShadow: '0 0 30px rgba(155,40,60,0.4)', animation: 'pulse 2s ease-in-out infinite' }}>
          <Cpu size={28} className="text-white" />
        </div>
      </div>
      <p className="mt-8 text-gray-500 dark:text-zinc-500 text-sm tracking-widest uppercase">Loading MEU AI</p>
      <div className="mt-3 flex gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-full"
            style={{ background: '#9B283C', animation: `typingBounce 1.4s ease-in-out infinite ${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
}
