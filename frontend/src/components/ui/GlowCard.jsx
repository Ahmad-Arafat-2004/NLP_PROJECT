export default function GlowCard({ children, className = '', hover = true, glow = false }) {
  return (
    <div
      className={`
        bg-white dark:bg-[#161616]
        rounded-2xl p-6
        border border-gray-100 dark:border-white/[0.07]
        transition-all duration-300
        ${hover ? 'hover:shadow-card-hover dark:hover:border-white/10 cursor-pointer' : ''}
        ${glow ? 'shadow-meu-sm' : 'shadow-card'}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
