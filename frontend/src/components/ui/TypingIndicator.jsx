export default function TypingIndicator() {
  return (
    <div className="flex gap-3 message-enter">
      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold bot-avatar" />

      <div className="bg-white dark:bg-[#1E1E1E] border border-gray-100 dark:border-white/[0.07] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1 shadow-card">
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot w-2 h-2 rounded-full"
            style={{ background: '#9B283C', opacity: 0.5 }} />
        ))}
      </div>
    </div>
  );
}
