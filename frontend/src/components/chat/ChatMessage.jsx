import { useState } from 'react';
import { Copy, ThumbsUp, ThumbsDown, Check } from 'lucide-react';

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(null);
  const isUser = message.role === 'user';

  const copy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 message-enter group ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${isUser ? 'user-avatar' : 'bot-avatar'}`} />

      <div className={`flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`} style={{ maxWidth: '70%' }}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed transition-all
            ${isUser
              ? 'text-white rounded-tr-sm'
              : 'bg-white dark:bg-[#1E1E1E] border border-gray-100 dark:border-white/[0.07] text-gray-800 dark:text-zinc-200 rounded-tl-sm shadow-card'
            }`}
          style={isUser ? { background: 'linear-gradient(135deg, #8E1F33 0%, #9B283C 60%, #C84B5C 100%)' } : {}}
        >
          {message.content || (
            <span className="flex gap-1 py-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-zinc-600 typing-dot" />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-zinc-600 typing-dot" />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-zinc-600 typing-dot" />
            </span>
          )}
        </div>

        <div className={`flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? 'flex-row-reverse' : ''}`}>
          <span className="text-[11px] text-gray-400 dark:text-zinc-600">{message.time}</span>
          {!isUser && (
            <div className="flex items-center gap-1">
              <button onClick={copy}
                className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-white/[0.06] text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors">
                {copied ? <Check size={11} className="text-green-500" /> : <Copy size={11} />}
              </button>
              <button onClick={() => setLiked(true)}
                className={`w-6 h-6 flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors ${liked === true ? '' : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'}`}
                style={liked === true ? { color: '#9B283C' } : {}}>
                <ThumbsUp size={11} />
              </button>
              <button onClick={() => setLiked(false)}
                className={`w-6 h-6 flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors ${liked === false ? 'text-red-500' : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'}`}>
                <ThumbsDown size={11} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
