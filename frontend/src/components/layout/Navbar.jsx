import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Bell, User, LogOut, Settings, ChevronDown, Menu, X, Cpu, Globe, Sun, Moon, Shield, GraduationCap, RefreshCw, CheckCheck } from 'lucide-react';
import { MAJORS } from '../../data/majors';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';

const API_BASE = 'http://localhost:8000';

const t = {
  en: {
    chat: 'Chatbot', roadmap: 'Roadmap', admin: 'Admin',
    notifications: 'Notifications', markRead: 'Mark all read',
    noNotifs: 'No notifications',
    administrator: 'Administrator', student: 'Student',
    profile: 'Profile', settings: 'Settings', signOut: 'Sign out',
    profileTitle: 'Profile', userId: 'University ID', role: 'Role',
    settingsTitle: 'Settings', theme: 'Theme', themeDark: 'Dark', themeLight: 'Light',
    language: 'Language', close: 'Close',
    major: 'Major', noMajor: 'Not selected', changeMajor: 'Change',
  },
  ar: {
    chat: 'المحادثة', roadmap: 'خارطة المساقات', admin: 'الإدارة',
    notifications: 'الإشعارات', markRead: 'تعيين الكل كمقروء',
    noNotifs: 'لا توجد إشعارات',
    administrator: 'مدير', student: 'طالب',
    profile: 'الملف الشخصي', settings: 'الإعدادات', signOut: 'تسجيل الخروج',
    profileTitle: 'الملف الشخصي', userId: 'الرقم الجامعي', role: 'الصلاحية',
    settingsTitle: 'الإعدادات', theme: 'المظهر', themeDark: 'داكن', themeLight: 'فاتح',
    language: 'اللغة', close: 'إغلاق',
    major: 'التخصص', noMajor: 'غير محدد', changeMajor: 'تغيير',
  },
};

function timeAgo(isoStr, lang) {
  const diff = (Date.now() - new Date(isoStr + 'Z')) / 1000;
  if (diff < 60)    return lang === 'ar' ? 'الآن' : 'just now';
  if (diff < 3600)  return lang === 'ar' ? `${Math.floor(diff / 60)} د` : `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return lang === 'ar' ? `${Math.floor(diff / 3600)} س` : `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return lang === 'ar' ? `${Math.floor(diff / 86400)} ي` : `${Math.floor(diff / 86400)}d ago`;
  return lang === 'ar' ? `${Math.floor(diff / 604800)} أ` : `${Math.floor(diff / 604800)}w ago`;
}

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { lang, toggle } = useLang();
  const { dark, toggle: toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [showNotifs, setShowNotifs]     = useState(false);
  const [showUser, setShowUser]         = useState(false);
  const [mobileOpen, setMobileOpen]     = useState(false);
  const [showProfile, setShowProfile]   = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const tr = t[lang];
  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`${API_BASE}/api/notifications/${user.id}`);
      if (res.ok) setNotifications(await res.json());
    } catch {}
  }, [user?.id]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);
  useEffect(() => {
    if (!user?.id) return;
    const id = setInterval(fetchNotifications, 30000);
    return () => clearInterval(id);
  }, [fetchNotifications]);
  const markRead = async (notifId) => {
    setNotifications(p => p.map(n => n.id === notifId ? { ...n, is_read: true } : n));
    try {
      await fetch(`${API_BASE}/api/notifications/mark-read/${notifId}/${user.id}`, { method: 'POST' });
    } catch {}
  };
  const markAllRead = async () => {
    setNotifications(p => p.map(n => ({ ...n, is_read: true })));
    try {
      await fetch(`${API_BASE}/api/notifications/mark-all-read/${user.id}`, { method: 'POST' });
      toast(lang === 'ar' ? 'تم تعيين جميع الإشعارات كمقروءة' : 'All notifications marked as read', 'success');
    } catch {}
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const navLinks = [
    { label: tr.chat, path: '/chat' },
    { label: tr.roadmap, path: '/student' },
    ...(isAdmin ? [{ label: tr.admin, path: '/admin' }] : []),
  ];

  const handleLogout = () => {
    toast(lang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Signed out successfully', 'info');
    setTimeout(() => { logout(); navigate('/'); }, 500);
  };

  const handleChangeMajor = () => {
    if (user?.id) localStorage.removeItem(`meu_major_${user.id}`);
    setShowSettings(false);
    navigate('/student', { state: { resetMajor: true }, replace: true });
  };

  const savedMajorId   = user?.id ? localStorage.getItem(`meu_major_${user.id}`) : null;
  const savedMajorInfo = MAJORS.find(m => m.id === savedMajorId);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
      style={{ background: 'linear-gradient(90deg, #6B1224 0%, #8E1F33 50%, #9B283C 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {}
        <Link to="/chat" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center group-hover:bg-white/25 transition-colors">
            <Cpu size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg text-white">
            MEU<span className="text-white/60 font-normal text-sm ml-1">AI</span>
          </span>
        </Link>

        {}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(l => (
            <Link key={l.path} to={l.path}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                ${location.pathname === l.path
                  ? 'bg-white/20 text-white border border-white/25'
                  : 'text-white/70 hover:text-white hover:bg-white/10'}`}>
              {l.label}
            </Link>
          ))}
        </div>

        {}
        <div className="flex items-center gap-2">
          {}
          <button onClick={toggle}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 hover:bg-white/10 transition-all text-white/70 hover:text-white text-xs font-medium">
            <Globe size={13} />
            {lang === 'en' ? 'العربية' : 'English'}
          </button>

          {}
          <button onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-white/20 hover:border-white/40 hover:bg-white/10 transition-all text-white/70 hover:text-white">
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {}
          <div className="relative">
            <button
              onClick={() => { setShowNotifs(!showNotifs); setShowUser(false); if (!showNotifs) fetchNotifications(); }}
              className="relative w-9 h-9 flex items-center justify-center rounded-xl border border-white/20 hover:border-white/40 hover:bg-white/10 transition-all text-white/70 hover:text-white">
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="notification-badge absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full text-[10px] font-bold flex items-center justify-center"
                  style={{ color: '#9B283C' }}>
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-12 w-80 bg-white dark:bg-[#161616] rounded-2xl border border-gray-100 dark:border-white/[0.07] shadow-card-hover overflow-hidden animate-slide-in-right">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-white/[0.07] flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">{tr.notifications}</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead}
                      className="flex items-center gap-1 text-xs hover:opacity-70 transition-opacity font-medium"
                      style={{ color: '#9B283C' }}>
                      <CheckCheck size={13} />
                      {tr.markRead}
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-10 text-center">
                      <Bell size={24} className="text-gray-200 dark:text-zinc-700 mx-auto mb-2" />
                      <p className="text-sm text-gray-400 dark:text-zinc-600">{tr.noNotifs}</p>
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id}
                        onClick={() => !n.is_read && markRead(n.id)}
                        className={`px-4 py-3 flex gap-3 transition-colors border-b border-gray-50 dark:border-white/[0.04] last:border-0
                          ${!n.is_read
                            ? 'bg-red-50/60 dark:bg-[#9B283C]/[0.07] cursor-pointer hover:bg-red-50 dark:hover:bg-[#9B283C]/[0.12]'
                            : 'cursor-default'}`}>
                        <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                          style={{ background: !n.is_read ? '#9B283C' : '#D1D5DB' }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 dark:text-zinc-200 truncate">
                            {lang === 'ar' ? (n.title_ar || n.title_en) : (n.title_en || n.title_ar)}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5 line-clamp-2">
                            {lang === 'ar' ? (n.body_ar || n.body_en) : (n.body_en || n.body_ar)}
                          </p>
                          <p className="text-[10px] text-gray-300 dark:text-zinc-600 mt-1">{timeAgo(n.created_at, lang)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {}
          <div className="relative">
            <button onClick={() => { setShowUser(!showUser); setShowNotifs(false); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 hover:bg-white/10 transition-all">
              <div className="w-7 h-7 rounded-full bg-white/25 flex items-center justify-center text-xs font-bold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm text-white/80 hidden sm:block">{user?.name}</span>
              <ChevronDown size={12} className="text-white/50" />
            </button>

            {showUser && (
              <div className="absolute right-0 top-12 w-48 bg-white dark:bg-[#161616] rounded-2xl border border-gray-100 dark:border-white/[0.07] shadow-card-hover overflow-hidden animate-slide-in-right">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-white/[0.07]">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-400 dark:text-zinc-500">{isAdmin ? tr.administrator : tr.student}</p>
                </div>
                <div className="py-1">
                  <button onClick={() => { setShowUser(false); setShowProfile(true); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/[0.04] transition-colors">
                    <User size={14} />{tr.profile}
                  </button>
                  <button onClick={() => { setShowUser(false); setShowSettings(true); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/[0.04] transition-colors">
                    <Settings size={14} />{tr.settings}
                  </button>
                  <div className="border-t border-gray-100 dark:border-white/[0.07] mt-1 pt-1">
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                      <LogOut size={14} />{tr.signOut}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {}
          <button className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl border border-white/20 text-white/70 hover:text-white hover:bg-white/10 transition-all"
            onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 px-4 py-3 flex flex-col gap-1" style={{ background: '#8E1F33' }}>
          {navLinks.map(l => (
            <Link key={l.path} to={l.path} onClick={() => setMobileOpen(false)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${location.pathname === l.path ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}`}>
              {l.label}
            </Link>
          ))}
        </div>
      )}

      {(showNotifs || showUser) && (
        <div className="fixed inset-0 z-[-1]" onClick={() => { setShowNotifs(false); setShowUser(false); }} />
      )}

      {}
      {showProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowProfile(false)}>
          <div className="bg-white dark:bg-[#161616] rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={e => e.stopPropagation()}>
            <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100 dark:border-white/[0.07]">
              <span className="font-semibold text-gray-900 dark:text-white">{tr.profileTitle}</span>
              <button onClick={() => setShowProfile(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors">
                <X size={16} />
              </button>
            </div>
            <div className="px-6 py-8 flex flex-col items-center gap-3 border-b border-gray-100 dark:border-white/[0.07]">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900 dark:text-white">{user?.name}</p>
                <span className="inline-flex items-center gap-1.5 mt-1 px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ background: 'rgba(155,40,60,0.1)', color: '#9B283C' }}>
                  {isAdmin ? <Shield size={11} /> : <GraduationCap size={11} />}
                  {isAdmin ? tr.administrator : tr.student}
                </span>
              </div>
            </div>
            <div className="px-6 py-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400 dark:text-zinc-500">{tr.userId}</span>
                <span className="text-sm font-mono font-semibold text-gray-800 dark:text-zinc-200">{user?.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400 dark:text-zinc-500">{tr.role}</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-zinc-200">
                  {isAdmin ? tr.administrator : tr.student}
                </span>
              </div>
            </div>
            <div className="px-6 pb-5">
              <button onClick={() => setShowProfile(false)}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
                {tr.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowSettings(false)}>
          <div className="bg-white dark:bg-[#161616] rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={e => e.stopPropagation()}>
            <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100 dark:border-white/[0.07]">
              <span className="font-semibold text-gray-900 dark:text-white">{tr.settingsTitle}</span>
              <button onClick={() => setShowSettings(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors">
                <X size={16} />
              </button>
            </div>
            <div className="px-6 py-4 flex flex-col gap-1">
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-white/[0.07]">
                <div className="flex items-center gap-3">
                  {dark ? <Moon size={16} className="text-gray-500 dark:text-zinc-400" /> : <Sun size={16} className="text-gray-500 dark:text-zinc-400" />}
                  <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">{tr.theme}</span>
                </div>
                <button onClick={toggleTheme}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-white/[0.1] text-gray-600 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-all">
                  {dark ? <Sun size={13} /> : <Moon size={13} />}
                  {dark ? tr.themeLight : tr.themeDark}
                </button>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-white/[0.07]">
                <div className="flex items-center gap-3">
                  <Globe size={16} className="text-gray-500 dark:text-zinc-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">{tr.language}</span>
                </div>
                <button onClick={toggle}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-white/[0.1] text-gray-600 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-all">
                  <Globe size={13} />
                  {lang === 'en' ? 'العربية' : 'English'}
                </button>
              </div>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <GraduationCap size={16} className="text-gray-500 dark:text-zinc-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">{tr.major}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 dark:text-zinc-400">
                    {savedMajorInfo ? `${savedMajorInfo.icon} ${savedMajorInfo.label[lang]}` : tr.noMajor}
                  </span>
                  <button onClick={handleChangeMajor}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-white/[0.1] text-gray-600 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-all">
                    <RefreshCw size={11} />
                    {tr.changeMajor}
                  </button>
                </div>
              </div>
            </div>
            <div className="px-6 pb-5">
              <button onClick={() => setShowSettings(false)}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
                {tr.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
