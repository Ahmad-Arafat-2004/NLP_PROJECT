import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Menu, Cpu, ArrowLeft, ArrowRight, WifiOff } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import ChatMessage from '../components/chat/ChatMessage';
import ChatSidebar from '../components/chat/ChatSidebar';
import SuggestedQuestions from '../components/chat/SuggestedQuestions';
import TypingIndicator from '../components/ui/TypingIndicator';
import { useLang } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const API_BASE  = 'http://localhost:8000';
const CHAT_API  = '/api/chat';

const ui = {
  en: {
    initialMessage: "Hello! I'm the MEU AI Assistant, here to help you with course registration, academic requirements, campus resources, and more. What would you like to know?",
    online: 'Online · MEU AI',
    offline: 'Offline · Backend not ready',
    assistantName: 'MEU AI Assistant',
    placeholder: 'Ask anything about MEU...',
    disclaimer: 'MEU AI can make mistakes. Verify important information with official university sources.',
    suggestions: 'Suggested questions',
    offlineMsg: 'Could not connect to the AI server. Make sure the Python backend is running on port 8000.',
  },
  ar: {
    initialMessage: "مرحباً! أنا مساعد MEU الذكي، هنا لمساعدتك في تسجيل المواد، والمتطلبات الأكاديمية، وموارد الحرم الجامعي. بماذا يمكنني مساعدتك؟",
    online: 'متصل · MEU AI',
    offline: 'غير متصل · السيرفر غير جاهز',
    assistantName: 'مساعد MEU الذكي',
    placeholder: 'اسأل أي شيء عن MEU...',
    disclaimer: 'قد يرتكب المساعد أخطاء. تحقق من المعلومات المهمة مع المصادر الرسمية.',
    suggestions: 'أسئلة مقترحة',
    offlineMsg: 'تعذّر الاتصال بالسيرفر. انتظر قليلاً ثم حاول مجدداً.',
  },
};

function formatTime(d) { return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

export default function ChatbotPage() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const { user } = useAuth();
  const { toast } = useToast();
  const tr = ui[lang];

  const getInitialMessage = () => ({
    id: 'init',
    role: 'assistant',
    content: tr.initialMessage,
    time: formatTime(new Date()),
  });

  const [messages, setMessages]           = useState([getInitialMessage()]);
  const [input, setInput]                 = useState('');
  const [isTyping, setIsTyping]           = useState(false);
  const [isStreaming, setIsStreaming]     = useState(false);
  const [ollamaOnline, setOllamaOnline]   = useState(true);
  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId]   = useState(null);

  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const abortRef   = useRef(null);
  const historyRef = useRef([]);
  const fetchConversations = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`${API_BASE}/api/conversations/${user.id}`);
      if (res.ok) setConversations(await res.json());
    } catch {}
  }, [user?.id]);

  const createConversation = async (title) => {
    if (!user?.id) return null;
    try {
      const res = await fetch(`${API_BASE}/api/conversations/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, title }),
      });
      if (res.ok) return (await res.json()).id;
    } catch {}
    return null;
  };

  const saveMessage = async (convId, role, content) => {
    if (!convId) return;
    try {
      await fetch(`${API_BASE}/api/conversations/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_id: convId, role, content }),
      });
    } catch {}
  };

  const loadConversation = async (convId) => {
    try {
      const res = await fetch(`${API_BASE}/api/conversations/${convId}/messages`);
      if (!res.ok) return;
      const msgs = await res.json();
      setMessages([
        getInitialMessage(),
        ...msgs.map(m => ({
          id: m.id,
          role: m.role,
          content: m.content,
          time: formatTime(new Date(m.created_at)),
        })),
      ]);
      historyRef.current = msgs.map(m => ({ role: m.role, content: m.content }));
    } catch {}
  };

  const deleteConversation = async (convId) => {
    try {
      await fetch(`${API_BASE}/api/conversations/${convId}`, { method: 'DELETE' });
    } catch {}
    setConversations(p => p.filter(c => c.id !== convId));
    if (activeConvId === convId) handleNewChat();
    toast(lang === 'ar' ? 'تم حذف المحادثة' : 'Conversation deleted', 'info');
  };
  useEffect(() => { fetchConversations(); }, [fetchConversations]);

  useEffect(() => {
    setMessages([getInitialMessage()]);
    setShowSuggestions(true);
    historyRef.current = [];
  }, [lang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);
  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || isStreaming) return;
    setInput('');
    setShowSuggestions(false);

    const userMsg = { id: Date.now(), role: 'user', content: msg, time: formatTime(new Date()) };
    setMessages(p => [...p, userMsg]);
    historyRef.current = [...historyRef.current, { role: 'user', content: msg }];
    let convId = activeConvId;
    if (!convId) {
      const title = msg.length > 60 ? msg.slice(0, 60) + '...' : msg;
      convId = await createConversation(title);
      if (convId) {
        setActiveConvId(convId);
        fetchConversations();
      }
    }

    await saveMessage(convId, 'user', msg);
    setIsTyping(true);
    const startTime = Date.now();

    try {
      const uid = user?.id ?? 'guest';
      const completedCourses = (() => { try { return JSON.parse(localStorage.getItem(`meu_completed_${uid}`) || '[]'); } catch { return []; } })();
      const failedCourses    = (() => { try { return JSON.parse(localStorage.getItem(`meu_failed_${uid}`)    || '[]'); } catch { return []; } })();
      const userMajor        = localStorage.getItem(`meu_major_${uid}`) || null;

      abortRef.current = new AbortController();
      const response = await fetch(CHAT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          stream: true,
          messages: historyRef.current,
          completed_courses: completedCourses.length ? completedCourses : null,
          failed_courses:    failedCourses.length    ? failedCourses    : null,
          user_major:        userMajor,
        }),
      });
      if (!response.ok) throw new Error('Server error');

      setOllamaOnline(true);
      setIsTyping(false);
      setIsStreaming(true);

      const assistantId = Date.now() + 1;
      setMessages(p => [...p, { id: assistantId, role: 'assistant', content: '', time: formatTime(new Date()) }]);

      const reader = new TextDecoder();
      const stream = response.body.getReader();
      let fullContent = '';

      while (true) {
        const { done, value } = await stream.read();
        if (done) break;
        for (const line of reader.decode(value, { stream: true }).split('\n').filter(Boolean)) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.mark_completed?.length) {
              const uid = user?.id ?? 'guest';
              const completedKey = `meu_completed_${uid}`;
              const failedKey    = `meu_failed_${uid}`;
              const existing  = (() => { try { return JSON.parse(localStorage.getItem(completedKey) || '[]'); } catch { return []; } })();
              const merged    = [...new Set([...existing, ...parsed.mark_completed])];
              const newCodes  = new Set(parsed.mark_completed);
              const oldFailed = (() => { try { return JSON.parse(localStorage.getItem(failedKey) || '[]'); } catch { return []; } })();
              const newFailed = oldFailed.filter(c => !newCodes.has(c));
              localStorage.setItem(completedKey, JSON.stringify(merged));
              localStorage.setItem(failedKey,    JSON.stringify(newFailed));
              if (user?.id) {
                fetch(`${API_BASE}/api/courses/completed/${user.id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ course_codes: merged }),
                }).catch(() => {});
                fetch(`${API_BASE}/api/courses/failed/${user.id}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ course_codes: newFailed }),
                }).catch(() => {});
              }
              if (user?.id) {
                const codes = parsed.mark_completed.join('، ');
                fetch(`${API_BASE}/api/notifications/`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    user_id: user.id,
                    title_ar: 'تم تحديد مواد كمُنجزة',
                    title_en: 'Courses Marked as Completed',
                    body_ar: `تم تحديد ${parsed.mark_completed.length} مادة كمُنجزة تلقائياً عبر المحادثة: ${codes}`,
                    body_en: `${parsed.mark_completed.length} course(s) auto-marked as completed via chat: ${parsed.mark_completed.join(', ')}`,
                  }),
                }).catch(() => {});
              }
              window.dispatchEvent(new CustomEvent('meu_courses_updated', {
                detail: { completed: parsed.mark_completed },
              }));
              toast(
                lang === 'ar'
                  ? `تم تحديد ${parsed.mark_completed.length} مادة كمُنجزة على خارطة المساقات ✓`
                  : `${parsed.mark_completed.length} course(s) marked as completed ✓`,
                'success'
              );
              continue;
            }

            const t = parsed.message?.content || '';
            fullContent += t;
            setMessages(p => p.map(m => m.id === assistantId ? { ...m, content: fullContent } : m));
          } catch {}
        }
      }

      historyRef.current = [...historyRef.current, { role: 'assistant', content: fullContent }];
      await saveMessage(convId, 'assistant', fullContent);
      fetch(`${API_BASE}/api/analytics/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id ?? null,
          conversation_id: convId,
          query: msg,
          response_preview: fullContent.slice(0, 120),
          category: 'عام',
          resolved: true,
          response_time_ms: Date.now() - startTime,
        }),
      }).catch(() => {});

      fetchConversations();

    } catch (err) {
      setIsTyping(false);
      if (err.name === 'AbortError') return;
      setOllamaOnline(false);
      setMessages(p => [...p, {
        id: Date.now() + 2,
        role: 'assistant',
        content: tr.offlineMsg,
        time: formatTime(new Date()),
        error: true,
      }]);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleNewChat = () => {
    if (abortRef.current) abortRef.current.abort();
    setMessages([getInitialMessage()]);
    setShowSuggestions(true);
    setSidebarOpen(false);
    historyRef.current = [];
    setIsStreaming(false);
    setIsTyping(false);
    setActiveConvId(null);
  };

  const handleSelectChat = (convId) => {
    if (abortRef.current) abortRef.current.abort();
    setActiveConvId(convId);
    setSidebarOpen(false);
    setShowSuggestions(false);
    setIsStreaming(false);
    setIsTyping(false);
    loadConversation(convId);
  };

  return (
    <div className="h-screen bg-[#F2F2F2] dark:bg-[#0D0D0D] flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 neon-grid opacity-40 pointer-events-none z-0" />
      <Navbar />

      <div className="flex flex-1 overflow-hidden pt-16 relative z-10">
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/30 dark:bg-black/60 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)} />
        )}

        <aside className={`
          fixed lg:relative top-16 bottom-0 left-0 z-40 lg:z-auto
          w-72 flex-shrink-0 shadow-card
          transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <ChatSidebar
            conversations={conversations}
            activeChat={activeConvId}
            onSelectChat={handleSelectChat}
            onNewChat={handleNewChat}
            onDeleteChat={deleteConversation}
          />
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          {}
          <div dir="ltr" className="flex items-center gap-3 px-4 sm:px-6 py-3
            border-b border-gray-200 dark:border-white/[0.07]
            bg-white dark:bg-[#161616] flex-shrink-0 shadow-sm">
            <button onClick={() => navigate('/')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10
                text-xs text-gray-500 dark:text-zinc-400
                hover:border-[#9B283C]/40 hover:text-[#9B283C] dark:hover:border-[#9B283C]/40 dark:hover:text-[#C84B5C]
                transition-all group flex-shrink-0">
              {lang === 'ar'
                ? <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                : <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />}
              <span>{lang === 'ar' ? 'الرئيسية' : 'Home'}</span>
            </button>
            <div className="w-px h-5 bg-gray-200 dark:bg-white/10 flex-shrink-0" />
            <button className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-white/[0.06] text-gray-400 dark:text-zinc-500"
              onClick={() => setSidebarOpen(true)}>
              <Menu size={16} />
            </button>
            <div className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)', boxShadow: '0 0 12px rgba(155,40,60,0.35)' }}>
              <Cpu size={15} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{tr.assistantName}</p>
              <div className="flex items-center gap-1.5">
                {ollamaOnline ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-gray-400 dark:text-zinc-500">{tr.online}</span>
                  </>
                ) : (
                  <>
                    <WifiOff size={11} className="text-red-500" />
                    <span className="text-xs text-red-500">{tr.offline}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5">
            {messages.map(msg => <ChatMessage key={msg.id} message={msg} />)}
            {isTyping && <TypingIndicator />}
            {showSuggestions && messages.length === 1 && (
              <div className="mt-6 animate-fade-in">
                <p className="text-xs text-gray-400 dark:text-zinc-600 mb-3 uppercase tracking-widest">{tr.suggestions}</p>
                <SuggestedQuestions onSelect={sendMessage} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {}
          <div className="px-4 sm:px-6 py-4 border-t border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#161616] flex-shrink-0">
            {!showSuggestions && messages.length > 1 && messages.length < 4 && (
              <div className="mb-3"><SuggestedQuestions onSelect={sendMessage} /></div>
            )}
            <div className="flex items-center gap-3
              bg-gray-50 dark:bg-[#1E1E1E]
              rounded-2xl px-4 py-3
              border border-gray-200 dark:border-white/10
              focus-within:border-[#9B283C] dark:focus-within:border-[#9B283C]/60
              transition-all">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={tr.placeholder}
                rows={1}
                className="flex-1 bg-transparent text-gray-800 dark:text-zinc-100 text-sm placeholder-gray-400 dark:placeholder-zinc-600 focus:outline-none resize-none leading-relaxed"
                style={{ maxHeight: 120 }}
                onInput={e => {
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isStreaming}
                className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 active:scale-90"
                style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
                <Send size={15} className="translate-x-0.5" />
              </button>
            </div>
            <p className="text-center text-[10px] text-gray-400 dark:text-zinc-600 mt-2">{tr.disclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
