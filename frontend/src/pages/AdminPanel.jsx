import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, Plus, Trash2, Edit3, Save, X, TrendingUp,
  Users, MessageSquare, HelpCircle, CheckCircle, AlertTriangle,
  Search, Filter, Download, ArrowLeft, Loader2, Bell,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import Navbar from '../components/layout/Navbar';
import GlowCard from '../components/ui/GlowCard';
import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const API_BASE = 'http://localhost:8000';

const PIE_COLORS = ['#9B283C', '#C84B5C', '#6B1224', '#E07B8A', '#B03050', '#7C1E30'];

const t = {
  en: {
    title: 'Admin', titleHighlight: 'Panel',
    subtitle: 'Manage FAQs, monitor analytics, and oversee chatbot performance.',
    export: 'Export Report', back: 'Back',
    tabs: [{ id: 'analytics', label: 'Analytics' }, { id: 'faqs', label: 'Manage FAQs' }, { id: 'notifs', label: 'Notifications' }],
    statLabels: ['Total Queries', 'Total Users', 'Resolution Rate', 'Active FAQs'],
    weeklyTitle: 'Weekly Query Volume', weeklySub: 'Queries this week',
    categoryTitle: 'By Category', categorySub: 'Query distribution',
    topTitle: 'Most Common Questions',
    recentTitle: 'Recent Queries',
    recentUser: 'User', recentQuery: 'Query', recentTime: 'Time', recentStatus: 'Status',
    resolved: 'Resolved', unresolved: 'Unresolved',
    searchPlaceholder: 'Search FAQs...', filter: 'Filter', addFaq: 'Add FAQ',
    newFaq: 'New FAQ', questionLabel: 'Question (Arabic)', questionEnLabel: 'Question (English)',
    answerLabel: 'Answer (Arabic)', answerEnLabel: 'Answer (English)',
    questionPlaceholder: 'Enter question in Arabic...', answerPlaceholder: 'Enter answer in Arabic...',
    categoryLabel: 'Category', saveFaq: 'Save FAQ', cancel: 'Cancel', save: 'Save',
    disable: 'Disable', enable: 'Enable', active: 'Active', inactive: 'Inactive',
    noFaqs: 'No FAQs found', loading: 'Loading...', error: 'Failed to load data',
    categories: ['Academic', 'Registration', 'Campus', 'Financial', 'Library', 'General'],
    notifTitle: 'Send Notification', notifTitleAr: 'Title (Arabic)', notifTitleEn: 'Title (English)',
    notifBodyAr: 'Body (Arabic)', notifBodyEn: 'Body (English)',
    notifTarget: 'Target', notifBroadcast: 'All Students (Broadcast)', notifSpecific: 'Specific Student ID',
    notifSend: 'Send Notification', notifSent: 'Notification sent!', notifIdPlaceholder: 'e.g. 202300001',
  },
  ar: {
    title: 'لوحة', titleHighlight: 'التحكم',
    subtitle: 'إدارة الأسئلة الشائعة، ومراقبة الإحصائيات، والإشراف على أداء الروبوت.',
    export: 'تصدير التقرير', back: 'رجوع',
    tabs: [{ id: 'analytics', label: 'الإحصائيات' }, { id: 'faqs', label: 'إدارة الأسئلة' }, { id: 'notifs', label: 'الإشعارات' }],
    statLabels: ['إجمالي الاستفسارات', 'المستخدمون', 'معدل الحل', 'الأسئلة النشطة'],
    weeklyTitle: 'حجم الاستفسارات الأسبوعية', weeklySub: 'الاستفسارات هذا الأسبوع',
    categoryTitle: 'حسب الفئة', categorySub: 'توزيع الاستفسارات',
    topTitle: 'الأسئلة الأكثر شيوعاً',
    recentTitle: 'الاستفسارات الأخيرة',
    recentUser: 'المستخدم', recentQuery: 'الاستفسار', recentTime: 'الوقت', recentStatus: 'الحالة',
    resolved: 'محلول', unresolved: 'غير محلول',
    searchPlaceholder: 'ابحث في الأسئلة الشائعة...', filter: 'تصفية', addFaq: 'إضافة سؤال',
    newFaq: 'سؤال جديد', questionLabel: 'السؤال (عربي)', questionEnLabel: 'السؤال (إنجليزي)',
    answerLabel: 'الإجابة (عربي)', answerEnLabel: 'الإجابة (إنجليزي)',
    questionPlaceholder: 'أدخل السؤال بالعربية...', answerPlaceholder: 'أدخل الإجابة بالعربية...',
    categoryLabel: 'الفئة', saveFaq: 'حفظ السؤال', cancel: 'إلغاء', save: 'حفظ',
    disable: 'تعطيل', enable: 'تفعيل', active: 'نشط', inactive: 'غير نشط',
    noFaqs: 'لا توجد أسئلة', loading: 'جارٍ التحميل...', error: 'فشل تحميل البيانات',
    categories: ['أكاديمي', 'تسجيل', 'حرم جامعي', 'مالي', 'مكتبة', 'عام'],
    notifTitle: 'إرسال إشعار', notifTitleAr: 'العنوان (عربي)', notifTitleEn: 'العنوان (إنجليزي)',
    notifBodyAr: 'النص (عربي)', notifBodyEn: 'النص (إنجليزي)',
    notifTarget: 'المستهدف', notifBroadcast: 'جميع الطلاب (بث عام)', notifSpecific: 'رقم طالب محدد',
    notifSend: 'إرسال الإشعار', notifSent: 'تم إرسال الإشعار!', notifIdPlaceholder: 'مثال: 202300001',
  },
};

const statIcons = [MessageSquare, Users, CheckCircle, HelpCircle];

function CustomTooltip({ active, payload, label, dark }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: dark ? '#1E1E1E' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.1)' : '#E5E7EB'}`, borderRadius: 10, padding: '8px 12px', fontSize: 11, color: dark ? '#E4E4E7' : '#374151' }}>
      <p style={{ color: dark ? '#A1A1AA' : '#6B7280', marginBottom: 4 }}>{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.fill }}>{p.name}: {p.value}</p>)}
    </div>
  );
}

function Spinner() {
  return <Loader2 size={18} className="animate-spin" style={{ color: '#9B283C' }} />;
}

export default function AdminPanel() {
  const navigate  = useNavigate();
  const { lang }  = useLang();
  const { dark }  = useTheme();
  const { user }  = useAuth();
  const tr        = t[lang];
  const { toast } = useToast();

  const [tab, setTab]       = useState('analytics');
  const [faqs, setFaqs]     = useState([]);
  const [summary, setSummary] = useState(null);
  const [recentQueries, setRecentQueries] = useState([]);
  const [loadingFaqs, setLoadingFaqs]       = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding]   = useState(false);
  const [newFaq, setNewFaq]   = useState({ question_ar: '', question_en: '', answer_ar: '', answer_en: '', category: tr.categories[0] });
  const [search, setSearch]   = useState('');
  const [saving, setSaving]   = useState(false);
  const [faqError, setFaqError] = useState('');
  const [notifForm, setNotifForm] = useState({ title_ar: '', title_en: '', body_ar: '', body_en: '', target: 'broadcast', user_id: '' });
  const [sendingNotif, setSendingNotif] = useState(false);
  const fetchFaqs = useCallback(async () => {
    setLoadingFaqs(true);
    try {
      const res = await fetch(`${API_BASE}/api/faqs/`);
      if (res.ok) setFaqs(await res.json());
    } finally {
      setLoadingFaqs(false);
    }
  }, []);
  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const [sumRes, recRes] = await Promise.all([
        fetch(`${API_BASE}/api/analytics/summary`),
        fetch(`${API_BASE}/api/analytics/recent?limit=15`),
      ]);
      if (sumRes.ok) setSummary(await sumRes.json());
      if (recRes.ok) setRecentQueries(await recRes.json());
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => { fetchFaqs(); fetchAnalytics(); }, [fetchFaqs, fetchAnalytics]);
  const statsValues = summary
    ? [
        { value: summary.total_queries.toLocaleString(), change: null, up: true },
        { value: summary.total_users.toLocaleString(),   change: null, up: true },
        { value: `${summary.resolution_rate}%`,          change: null, up: true },
        { value: summary.total_faqs.toLocaleString(),    change: null, up: true },
      ]
    : tr.statLabels.map(() => ({ value: '—', change: null, up: true }));
  const weeklyData = summary?.weekly_queries ?? [];
  const pieData    = (summary?.top_categories ?? []).map((c, i) => ({
    name: c.category,
    value: c.count,
    color: PIE_COLORS[i % PIE_COLORS.length],
  }));
  const topQueries = summary?.top_queries ?? [];
  const deleteFaq = async (id) => {
    const res = await fetch(`${API_BASE}/api/faqs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      toast(lang === 'ar' ? 'تم حذف السؤال بنجاح' : 'FAQ deleted successfully', 'success');
    } else {
      toast(lang === 'ar' ? 'فشل حذف السؤال' : 'Failed to delete FAQ', 'error');
    }
  };

  const toggleFaq = async (faq) => {
    const res = await fetch(`${API_BASE}/api/faqs/${faq.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !faq.is_active }),
    });
    if (res.ok) {
      const updated = await res.json();
      setFaqs((prev) => prev.map((f) => f.id === faq.id ? updated : f));
      const active = !faq.is_active;
      toast(
        lang === 'ar'
          ? (active ? 'تم تفعيل السؤال' : 'تم تعطيل السؤال')
          : (active ? 'FAQ enabled' : 'FAQ disabled'),
        active ? 'success' : 'warning'
      );
    } else {
      toast(lang === 'ar' ? 'فشل تحديث السؤال' : 'Failed to update FAQ', 'error');
    }
  };

  const saveFaqEdit = async (id, data) => {
    setSaving(true);
    const res = await fetch(`${API_BASE}/api/faqs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const updated = await res.json();
      setFaqs((prev) => prev.map((f) => f.id === id ? updated : f));
      toast(lang === 'ar' ? 'تم تحديث السؤال بنجاح' : 'FAQ updated successfully', 'success');
    } else {
      toast(lang === 'ar' ? 'فشل تحديث السؤال' : 'Failed to update FAQ', 'error');
    }
    setSaving(false);
    setEditing(null);
  };

  const addFaq = async () => {
    if (!newFaq.question_ar || !newFaq.answer_ar) return;
    setSaving(true);
    setFaqError('');
    try {
      const res = await fetch(`${API_BASE}/api/faqs/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newFaq, created_by: user?.id }),
      });
      if (res.ok) {
        const created = await res.json();
        setFaqs((prev) => [created, ...prev]);
        setNewFaq({ question_ar: '', question_en: '', answer_ar: '', answer_en: '', category: tr.categories[0] });
        setAdding(false);
        toast(lang === 'ar' ? 'تمت إضافة السؤال بنجاح' : 'FAQ added successfully', 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        const msg = err.detail || (lang === 'ar' ? 'فشل حفظ السؤال' : 'Failed to save FAQ');
        setFaqError(msg);
        toast(msg, 'error');
      }
    } catch {
      const msg = lang === 'ar' ? 'تعذّر الاتصال بالخادم' : 'Cannot connect to server';
      setFaqError(msg);
      toast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const sendNotification = async () => {
    if (!notifForm.title_ar || !notifForm.body_ar) return;
    if (notifForm.target === 'specific' && !notifForm.user_id) return;
    setSendingNotif(true);
    try {
      const res = await fetch(`${API_BASE}/api/notifications/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title_ar: notifForm.title_ar,
          title_en: notifForm.title_en,
          body_ar: notifForm.body_ar,
          body_en: notifForm.body_en,
          user_id: notifForm.target === 'specific' ? notifForm.user_id : null,
        }),
      });
      if (res.ok) {
        toast(tr.notifSent, 'success');
        setNotifForm({ title_ar: '', title_en: '', body_ar: '', body_en: '', target: 'broadcast', user_id: '' });
      } else {
        toast(lang === 'ar' ? 'فشل إرسال الإشعار' : 'Failed to send notification', 'error');
      }
    } catch {
      toast(lang === 'ar' ? 'تعذّر الاتصال بالخادم' : 'Cannot connect to server', 'error');
    } finally {
      setSendingNotif(false);
    }
  };

  const displayQuestion = (faq) => lang === 'ar' ? faq.question_ar : (faq.question_en || faq.question_ar);
  const displayAnswer   = (faq) => lang === 'ar' ? faq.answer_ar   : (faq.answer_en   || faq.answer_ar);

  const filtered = faqs.filter((f) => {
    const q = displayQuestion(f).toLowerCase();
    const c = (f.category || '').toLowerCase();
    const s = search.toLowerCase();
    return q.includes(s) || c.includes(s);
  });

  return (
    <div className="min-h-screen bg-[#F2F2F2] dark:bg-[#0D0D0D] relative">
      <div className="absolute inset-0 neon-grid opacity-40 pointer-events-none" />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12">
        <button onClick={() => navigate('/chat')}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 mb-4 transition-colors group">
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          {tr.back}
        </button>

        {}
        <div className="mb-8 page-enter flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {tr.title} <span className="gradient-text">{tr.titleHighlight}</span>
            </h1>
            <p className="text-gray-400 dark:text-zinc-500 mt-1">{tr.subtitle}</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm bg-white dark:bg-[#161616] border border-gray-200 dark:border-white/10 text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-300 dark:hover:border-white/20 transition-all shadow-sm">
            <Download size={14} />{tr.export}
          </button>
        </div>

        {}
        <div className="flex gap-1 mb-8 bg-white dark:bg-[#161616] rounded-2xl p-1 w-fit border border-gray-200 dark:border-white/[0.07] shadow-sm">
          {tr.tabs.map((tabItem) => (
            <button key={tabItem.id} onClick={() => setTab(tabItem.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${tab === tabItem.id
                  ? 'text-white shadow-meu-sm'
                  : 'text-gray-500 dark:text-zinc-500 hover:text-gray-800 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/[0.04]'}`}
              style={tab === tabItem.id ? { background: 'linear-gradient(135deg, #8E1F33, #9B283C)' } : {}}>
              {tabItem.id === 'analytics' ? <BarChart3 size={15} /> : <HelpCircle size={15} />}
              {tabItem.label}
            </button>
          ))}
        </div>

        {}
        {tab === 'analytics' && (
          <div className="space-y-6 animate-fade-in">

            {}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {tr.statLabels.map((label, i) => {
                const Icon = statIcons[i];
                const val  = statsValues[i];
                return (
                  <div key={label} className="bg-white dark:bg-[#161616] rounded-2xl p-5 border border-gray-100 dark:border-white/[0.07] shadow-card hover:shadow-card-hover transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, rgba(142,31,51,0.15), rgba(155,40,60,0.15))' }}>
                        <Icon size={16} style={{ color: '#9B283C' }} />
                      </div>
                      {loadingAnalytics && <Spinner />}
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {val.value}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-zinc-500 mt-1">{label}</div>
                  </div>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {}
              <div className="lg:col-span-2 bg-white dark:bg-[#161616] rounded-2xl p-6 border border-gray-100 dark:border-white/[0.07] shadow-card">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{tr.weeklyTitle}</h3>
                <p className="text-xs text-gray-400 dark:text-zinc-500 mb-5">{tr.weeklySub}</p>
                {loadingAnalytics ? (
                  <div className="h-[220px] flex items-center justify-center"><Spinner /></div>
                ) : weeklyData.length === 0 ? (
                  <div className="h-[220px] flex items-center justify-center text-sm text-gray-300 dark:text-zinc-600">
                    {lang === 'ar' ? 'لا توجد بيانات بعد' : 'No data yet'}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={weeklyData} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip dark={dark} />} />
                      <Bar dataKey="queries" fill="rgba(155,40,60,0.75)" radius={[4, 4, 0, 0]} name={lang === 'ar' ? 'استفسارات' : 'queries'} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {}
              <div className="bg-white dark:bg-[#161616] rounded-2xl p-6 border border-gray-100 dark:border-white/[0.07] shadow-card">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{tr.categoryTitle}</h3>
                <p className="text-xs text-gray-400 dark:text-zinc-500 mb-4">{tr.categorySub}</p>
                {loadingAnalytics ? (
                  <div className="h-[140px] flex items-center justify-center"><Spinner /></div>
                ) : pieData.length === 0 ? (
                  <div className="h-[140px] flex items-center justify-center text-sm text-gray-300 dark:text-zinc-600">
                    {lang === 'ar' ? 'لا توجد بيانات بعد' : 'No data yet'}
                  </div>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={140}>
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                          {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(v, n) => [v, n]}
                          contentStyle={{ background: dark ? '#1E1E1E' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.1)' : '#E5E7EB'}`, borderRadius: 8, fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-3">
                      {pieData.map((d) => (
                        <div key={d.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                            <span className="text-gray-500 dark:text-zinc-400">{d.name}</span>
                          </div>
                          <span className="text-gray-700 dark:text-zinc-200 font-medium">{d.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {}
            <GlowCard className="!p-0 overflow-hidden" hover={false}>
              <div className="px-6 py-4 border-b border-gray-100 dark:border-white/[0.07] flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <TrendingUp size={16} style={{ color: '#9B283C' }} />{tr.topTitle}
                </h3>
                {loadingAnalytics && <Spinner />}
              </div>
              {topQueries.length === 0 && !loadingAnalytics ? (
                <div className="px-6 py-10 text-center text-sm text-gray-300 dark:text-zinc-600">
                  {lang === 'ar' ? 'لا توجد استفسارات مسجّلة بعد' : 'No queries logged yet'}
                </div>
              ) : (
                <div className="divide-y divide-gray-50 dark:divide-white/[0.05]">
                  {topQueries.map((q, i) => (
                    <div key={i} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors">
                      <span className="text-2xl font-bold text-gray-200 dark:text-white/[0.08] w-6 text-center">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 dark:text-zinc-300 truncate">{q.query}</p>
                      </div>
                      <span className="text-sm font-semibold flex-shrink-0" style={{ color: '#9B283C' }}>{q.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </GlowCard>

            {}
            <GlowCard className="!p-0 overflow-hidden" hover={false}>
              <div className="px-6 py-4 border-b border-gray-100 dark:border-white/[0.07] flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <MessageSquare size={16} style={{ color: '#9B283C' }} />{tr.recentTitle}
                </h3>
                {loadingAnalytics && <Spinner />}
              </div>
              {recentQueries.length === 0 && !loadingAnalytics ? (
                <div className="px-6 py-10 text-center text-sm text-gray-300 dark:text-zinc-600">
                  {lang === 'ar' ? 'لا توجد استفسارات مسجّلة بعد' : 'No queries logged yet'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-white/[0.07] bg-gray-50 dark:bg-white/[0.02]">
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wide">{tr.recentUser}</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wide">{tr.recentQuery}</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wide">{tr.recentTime}</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wide">{tr.recentStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-white/[0.04]">
                      {recentQueries.map((q, i) => (
                        <tr key={i} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                          <td className="px-6 py-3 text-gray-600 dark:text-zinc-400 whitespace-nowrap">
                            {q.user_name || (lang === 'ar' ? 'زائر' : 'Guest')}
                          </td>
                          <td className="px-6 py-3 text-gray-800 dark:text-zinc-200 max-w-xs truncate">{q.query}</td>
                          <td className="px-6 py-3 text-gray-400 dark:text-zinc-600 whitespace-nowrap text-xs">
                            {new Date(q.created_at).toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="px-6 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                              q.resolved
                                ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                : 'bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400'
                            }`}>
                              {q.resolved
                                ? <><CheckCircle size={10} />{tr.resolved}</>
                                : <><AlertTriangle size={10} />{tr.unresolved}</>}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlowCard>
          </div>
        )}

        {}
        {tab === 'faqs' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
                <input value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder={tr.searchPlaceholder}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-white/10 text-sm text-gray-700 dark:text-zinc-300 placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all shadow-sm" />
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm bg-white dark:bg-[#161616] border border-gray-200 dark:border-white/10 text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white transition-all shadow-sm">
                  <Filter size={14} />{tr.filter}
                </button>
                <button onClick={() => setAdding(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-300 active:scale-95 shadow-meu-sm"
                  style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
                  <Plus size={15} />{tr.addFaq}
                </button>
              </div>
            </div>

            {}
            {adding && (
              <div className="bg-white dark:bg-[#161616] rounded-2xl p-6 border border-gray-200 dark:border-white/[0.07] shadow-card animate-slide-up">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Plus size={16} style={{ color: '#9B283C' }} />{tr.newFaq}
                </h3>
                <div className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.questionLabel} *</label>
                      <input value={newFaq.question_ar}
                        onChange={(e) => setNewFaq({ ...newFaq, question_ar: e.target.value })}
                        placeholder={tr.questionPlaceholder} dir="rtl"
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.questionEnLabel}</label>
                      <input value={newFaq.question_en}
                        onChange={(e) => setNewFaq({ ...newFaq, question_en: e.target.value })}
                        placeholder="Question in English..."
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.answerLabel} *</label>
                      <textarea value={newFaq.answer_ar}
                        onChange={(e) => setNewFaq({ ...newFaq, answer_ar: e.target.value })}
                        placeholder={tr.answerPlaceholder} dir="rtl" rows={3}
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all resize-none" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.answerEnLabel}</label>
                      <textarea value={newFaq.answer_en}
                        onChange={(e) => setNewFaq({ ...newFaq, answer_en: e.target.value })}
                        placeholder="Answer in English..." rows={3}
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all resize-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.categoryLabel}</label>
                    <select value={newFaq.category}
                      onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                      className="px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-zinc-300 text-sm focus:outline-none transition-all">
                      {tr.categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  {faqError && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-xl px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
                      {faqError}
                    </div>
                  )}
                  <div className="flex gap-3">
                    <button onClick={addFaq} disabled={saving || !newFaq.question_ar || !newFaq.answer_ar}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95 disabled:opacity-50"
                      style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
                      {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                      {tr.saveFaq}
                    </button>
                    <button onClick={() => { setAdding(false); setFaqError(''); }}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white transition-all">
                      <X size={14} />{tr.cancel}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {}
            {loadingFaqs ? (
              <div className="flex items-center justify-center py-16 gap-3 text-gray-400 dark:text-zinc-500">
                <Spinner />{tr.loading}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((faq) => (
                  <div key={faq.id}
                    className={`bg-white dark:bg-[#161616] rounded-2xl border transition-all duration-300 overflow-hidden shadow-sm
                      ${faq.is_active ? 'border-gray-200 dark:border-white/[0.07]' : 'border-gray-100 dark:border-white/[0.04] opacity-60'}`}>
                    {editing?.id === faq.id ? (
                      <EditFaqForm faq={editing} onSave={saveFaqEdit} onCancel={() => setEditing(null)} tr={tr} dark={dark} saving={saving} />
                    ) : (
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                              <span className="text-xs px-2 py-0.5 rounded-full border"
                                style={{ background: 'rgba(155,40,60,0.08)', color: '#9B283C', borderColor: 'rgba(155,40,60,0.2)' }}>
                                {faq.category}
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                                faq.is_active
                                  ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800/40'
                                  : 'bg-gray-50 dark:bg-white/[0.04] text-gray-400 dark:text-zinc-500 border-gray-200 dark:border-white/[0.07]'
                              }`}>
                                {faq.is_active ? tr.active : tr.inactive}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-zinc-100">{displayQuestion(faq)}</p>
                            <p className="text-sm text-gray-400 dark:text-zinc-500 mt-1.5 leading-relaxed">{displayAnswer(faq)}</p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button onClick={() => toggleFaq(faq)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.07] text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white">
                              {faq.is_active ? tr.disable : tr.enable}
                            </button>
                            <button onClick={() => setEditing(faq)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.07] text-gray-400 dark:text-zinc-500 transition-all"
                              onMouseEnter={(e) => { e.currentTarget.style.color = '#9B283C'; e.currentTarget.style.borderColor = 'rgba(155,40,60,0.3)'; }}
                              onMouseLeave={(e) => { e.currentTarget.style.color = ''; e.currentTarget.style.borderColor = ''; }}>
                              <Edit3 size={13} />
                            </button>
                            <button onClick={() => deleteFaq(faq.id)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.07] text-gray-400 dark:text-zinc-500 hover:text-red-500 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 dark:hover:border-red-800/40 transition-all">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {filtered.length === 0 && !loadingFaqs && (
                  <div className="text-center py-12">
                    <HelpCircle size={32} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-400">{tr.noFaqs}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {}
        {tab === 'notifs' && (
          <div className="max-w-2xl mx-auto">
            <GlowCard className="p-7">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(155,40,60,0.1)' }}>
                  <Bell size={18} style={{ color: '#9B283C' }} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">{tr.notifTitle}</h3>
                  <p className="text-xs text-gray-400 dark:text-zinc-500">{lang === 'ar' ? 'أرسل إشعاراً لجميع الطلاب أو لطالب محدد' : 'Send a notification to all students or a specific student'}</p>
                </div>
              </div>

              <div className="space-y-4">
                {}
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-500 mb-2">{tr.notifTarget}</label>
                  <div className="flex gap-3">
                    {['broadcast', 'specific'].map(opt => (
                      <button key={opt} onClick={() => setNotifForm(f => ({ ...f, target: opt, user_id: '' }))}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                          notifForm.target === opt
                            ? 'text-white border-transparent'
                            : 'bg-gray-50 dark:bg-white/[0.04] border-gray-200 dark:border-white/10 text-gray-500 dark:text-zinc-400'
                        }`}
                        style={notifForm.target === opt ? { background: 'linear-gradient(135deg,#8E1F33,#9B283C)' } : {}}>
                        {opt === 'broadcast' ? tr.notifBroadcast : tr.notifSpecific}
                      </button>
                    ))}
                  </div>
                </div>

                {}
                {notifForm.target === 'specific' && (
                  <input
                    value={notifForm.user_id}
                    onChange={e => setNotifForm(f => ({ ...f, user_id: e.target.value.replace(/\D/g, '').slice(0, 9) }))}
                    placeholder={tr.notifIdPlaceholder}
                    inputMode="numeric"
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all"
                  />
                )}

                {}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.notifTitleAr}</label>
                    <input dir="rtl" value={notifForm.title_ar}
                      onChange={e => setNotifForm(f => ({ ...f, title_ar: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.notifTitleEn}</label>
                    <input value={notifForm.title_en}
                      onChange={e => setNotifForm(f => ({ ...f, title_en: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all" />
                  </div>
                </div>

                {}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.notifBodyAr}</label>
                    <textarea dir="rtl" rows={3} value={notifForm.body_ar}
                      onChange={e => setNotifForm(f => ({ ...f, body_ar: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all resize-none" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1.5">{tr.notifBodyEn}</label>
                    <textarea rows={3} value={notifForm.body_en}
                      onChange={e => setNotifForm(f => ({ ...f, body_en: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all resize-none" />
                  </div>
                </div>

                {}
                <button onClick={sendNotification}
                  disabled={sendingNotif || !notifForm.title_ar || !notifForm.body_ar || (notifForm.target === 'specific' && !notifForm.user_id)}
                  className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg,#8E1F33,#9B283C)' }}>
                  {sendingNotif ? <><Loader2 size={15} className="animate-spin" />{tr.loading}</> : <>{tr.notifSend}</>}
                </button>
              </div>
            </GlowCard>
          </div>
        )}
      </main>

      <footer className="bg-[#F2F2F2] dark:bg-[#0D0D0D]">
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #9B283C, transparent)' }} />
        <div className="py-6 text-center">
          <p className="text-sm font-bold tracking-widest uppercase mb-1"
            style={{ background: 'linear-gradient(135deg, #8E1F33, #C84B5C)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {lang === 'ar' ? 'RAG RAGNER' : 'RAG RAGNER'}
          </p>
          <p className="text-[11px] text-gray-400 dark:text-zinc-600 tracking-wide">
            {lang === 'ar' ? 'صنع بواسطة RAG RAGNER · جميع الحقوق محفوظة © 2025' : 'Made by RAG RAGNER · © 2025 All rights reserved'}
          </p>
        </div>
      </footer>
    </div>
  );
}

function EditFaqForm({ faq, onSave, onCancel, tr, dark, saving }) {
  const [form, setForm] = useState({
    question_ar: faq.question_ar || '',
    question_en: faq.question_en || '',
    answer_ar:   faq.answer_ar   || '',
    answer_en:   faq.answer_en   || '',
    category:    faq.category    || '',
  });

  return (
    <div className={`p-5 border-b ${dark ? 'bg-[#9B283C]/[0.06] border-[#9B283C]/20' : 'bg-red-50/50 border-red-100'}`}>
      <div className="space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1">{tr.questionLabel}</label>
            <input value={form.question_ar} dir="rtl"
              onChange={(e) => setForm({ ...form, question_ar: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1">{tr.questionEnLabel}</label>
            <input value={form.question_en}
              onChange={(e) => setForm({ ...form, question_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all" />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1">{tr.answerLabel}</label>
            <textarea value={form.answer_ar} dir="rtl" rows={3}
              onChange={(e) => setForm({ ...form, answer_ar: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all resize-none" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-zinc-500 mb-1">{tr.answerEnLabel}</label>
            <textarea value={form.answer_en} rows={3}
              onChange={(e) => setForm({ ...form, answer_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#9B283C] transition-all resize-none" />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onSave(faq.id, form)} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all active:scale-95 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
            {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
            {tr.save}
          </button>
          <button onClick={onCancel}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white transition-all">
            <X size={12} />{tr.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
