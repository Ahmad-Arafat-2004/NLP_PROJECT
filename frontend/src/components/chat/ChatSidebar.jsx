import { useState } from 'react';
import { Plus, MessageSquare, Trash2, Search, Clock } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

function timeAgo(isoStr, lang) {
  const diff = (Date.now() - new Date(isoStr + 'Z')) / 1000;
  if (diff < 60)   return lang === 'ar' ? 'الآن' : 'just now';
  if (diff < 3600) return lang === 'ar' ? `${Math.floor(diff / 60)} د` : `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return lang === 'ar' ? `${Math.floor(diff / 3600)} س` : `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return lang === 'ar' ? `${Math.floor(diff / 86400)} ي` : `${Math.floor(diff / 86400)}d ago`;
  return lang === 'ar' ? `${Math.floor(diff / 604800)} أ` : `${Math.floor(diff / 604800)}w ago`;
}

export default function ChatSidebar({ conversations = [], onSelectChat, activeChat, onNewChat, onDeleteChat }) {
  const { lang } = useLang();
  const [search, setSearch] = useState('');

  const filtered = conversations.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#161616] border-r border-gray-100 dark:border-white/[0.07]">
      {}
      <div className="p-4 border-b border-gray-100 dark:border-white/[0.07]">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-sm text-white
            transition-all duration-300 active:scale-95 shadow-meu-sm hover:shadow-meu"
          style={{ background: 'linear-gradient(135deg, #8E1F33 0%, #9B283C 60%, #C84B5C 100%)' }}
        >
          <Plus size={15} />
          {lang === 'ar' ? 'محادثة جديدة' : 'New Chat'}
        </button>
      </div>

      {}
      <div className="px-4 py-3">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={lang === 'ar' ? 'بحث...' : 'Search chats...'}
            className="w-full pl-8 pr-3 py-2 rounded-xl
              bg-gray-50 dark:bg-[#1E1E1E]
              border border-gray-200 dark:border-white/10
              text-sm text-gray-600 dark:text-zinc-300
              placeholder-gray-300 dark:placeholder-zinc-600
              focus:outline-none transition-colors"
          />
        </div>
      </div>

      {}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
        {conversations.length > 0 && (
          <p className="text-[11px] text-gray-400 dark:text-zinc-600 uppercase tracking-widest px-2 mb-2 flex items-center gap-1">
            <Clock size={10} />
            {lang === 'ar' ? 'الأخيرة' : 'Recent'}
          </p>
        )}

        {filtered.map(chat => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`w-full text-left flex items-start gap-3 px-3 py-3 rounded-xl transition-all duration-200 group
              ${activeChat === chat.id
                ? 'border text-gray-900 dark:text-white'
                : 'hover:bg-gray-50 dark:hover:bg-white/[0.04] text-gray-500 dark:text-zinc-500 hover:text-gray-700 dark:hover:text-zinc-300'
              }`}
            style={activeChat === chat.id ? { background: 'rgba(155,40,60,0.06)', borderColor: 'rgba(155,40,60,0.2)' } : {}}
          >
            <MessageSquare size={14} className="mt-0.5 flex-shrink-0"
              style={{ color: activeChat === chat.id ? '#9B283C' : undefined }} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{chat.title}</p>
              <p className="text-[10px] text-gray-300 dark:text-zinc-700 mt-1">{timeAgo(chat.updated_at, lang)}</p>
            </div>
            <button
              onClick={e => { e.stopPropagation(); onDeleteChat(chat.id); }}
              className="opacity-0 group-hover:opacity-100 mt-0.5 w-5 h-5 flex items-center justify-center rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-300 dark:text-zinc-600 hover:text-red-500 transition-all">
              <Trash2 size={11} />
            </button>
          </button>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-8">
            <MessageSquare size={24} className="text-gray-200 dark:text-zinc-700 mx-auto mb-2" />
            <p className="text-sm text-gray-400 dark:text-zinc-600">
              {lang === 'ar' ? 'لا توجد محادثات' : 'No chats yet'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
