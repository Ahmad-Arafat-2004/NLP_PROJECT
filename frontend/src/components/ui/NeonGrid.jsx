export default function NeonGrid({ dark = false }) {
  const r = dark
    ? { grid: 'neon-grid-dark', topGrad: 'rgba(255,255,255,0.06)', botGrad: 'rgba(255,255,255,0.04)', beamA: 'rgba(255,255,255,0.5)', beamB: 'rgba(255,200,210,0.5)' }
    : { grid: 'neon-grid',      topGrad: 'rgba(155,40,60,0.10)',   botGrad: 'rgba(155,40,60,0.06)',  beamA: 'rgba(155,40,60,0.6)',   beamB: 'rgba(200,75,92,0.5)'   };

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <div className={`absolute inset-0 ${r.grid} opacity-70`} />

      {}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full pointer-events-none"
        style={{ background: `radial-gradient(ellipse at center, ${r.topGrad} 0%, transparent 70%)`, filter: 'blur(40px)' }} />

      {}
      <div className="absolute bottom-0 right-0 w-[600px] h-[400px] rounded-full pointer-events-none"
        style={{ background: `radial-gradient(ellipse at center, ${r.botGrad} 0%, transparent 70%)`, filter: 'blur(60px)' }} />

      {}
      <div className="absolute top-1/4 left-1/4 w-[2px] h-[280px] rotate-12 opacity-15"
        style={{ background: `linear-gradient(180deg, transparent, ${r.beamA}, transparent)`, animation: 'float 8s ease-in-out infinite' }} />
      <div className="absolute top-1/3 right-1/3 w-[2px] h-[200px] -rotate-12 opacity-10"
        style={{ background: `linear-gradient(180deg, transparent, ${r.beamB}, transparent)`, animation: 'float 10s ease-in-out infinite 2s' }} />
    </div>
  );
}
