import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  ArrowRight, Cpu, BookOpen, Users, Zap, Shield, MessageSquare,
  GraduationCap, Star, ChevronRight, Globe, Sun, Moon,
} from 'lucide-react';
import ParticleBackground from '../components/ui/ParticleBackground';
import NeonGrid from '../components/ui/NeonGrid';
import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const API_BASE = 'http://localhost:8000';

const content = {
  en: {
    dir: 'ltr',
    signIn: 'Sign In',
    badge: 'AI-Powered University Assistant',
    heroLine1: 'Your Smart',
    heroHighlight: 'Campus',
    heroLine2: 'Assistant',
    heroDesc: 'Your web-based AI assistant for Middle East University. Ask anything, anytime.',
    startChatting: 'Start Chatting',
    learnMore: 'Learn More',
    whyTitle: 'Why Choose',
    whySub: 'The most advanced university chatbot, built for modern students.',
    ctaTitle: 'Ready to Get',
    ctaHighlight: 'Smarter',
    ctaTitleEnd: ' Answers?',
    ctaSub: 'Join thousands of students who already use UniAI every day.',
    ctaBtn: 'Start For Free',
    footer: 'Built with',
    footerEnd: 'for MEU students.',
    statLabels: ['Registered Users', 'Total Queries', 'Active FAQs', 'Resolution Rate'],
    features: [
      { icon: Zap,         title: 'Instant Answers',   desc: 'Get immediate responses to all university-related questions 24/7.' },
      { icon: BookOpen,    title: 'Academic Help',      desc: 'Course info, schedules, requirements, and academic resources.' },
      { icon: Shield,      title: 'Secure & Private',   desc: 'Your conversations are encrypted and completely confidential.' },
      { icon: Users,       title: 'Student Focused',    desc: 'Built specifically for university students with context-aware AI.' },
    ],
    faqs: [
      'What are the graduation requirements?',
      'How do I register for next semester?',
      'When are final exams scheduled?',
      'How to apply for financial aid?',
    ],
    bubbles: ['How do I register?', 'Exam schedule?', 'Library hours?'],
  },
  ar: {
    dir: 'rtl',
    signIn: 'تسجيل الدخول',
    badge: 'مساعد جامعي مدعوم بالذكاء الاصطناعي',
    heroLine1: 'مساعدك الذكي',
    heroHighlight: 'الجامعي',
    heroLine2: 'في متناول يدك',
    heroDesc: 'مساعدك الذكي عبر الإنترنت لجامعة الشرق الأوسط. اسأل أي شيء، في أي وقت.',
    startChatting: 'ابدأ المحادثة',
    learnMore: 'اعرف أكثر',
    whyTitle: 'لماذا تختار',
    whySub: 'أكثر روبوتات الدردشة الجامعية تطوراً، مصمم للطلاب المعاصرين.',
    ctaTitle: 'هل أنت مستعد للحصول على',
    ctaHighlight: 'إجابات أذكى',
    ctaTitleEnd: '؟',
    ctaSub: 'انضم إلى آلاف الطلاب الذين يستخدمون UniAI يومياً.',
    ctaBtn: 'ابدأ مجاناً',
    footer: 'صُنع بـ',
    footerEnd: 'لطلاب جامعة الشرق الأوسط.',
    statLabels: ['مستخدم مسجّل', 'إجمالي الاستفسارات', 'أسئلة شائعة نشطة', 'معدل الحل'],
    features: [
      { icon: Zap,      title: 'إجابات فورية',    desc: 'احصل على ردود فورية على جميع الأسئلة الجامعية على مدار الساعة.' },
      { icon: BookOpen, title: 'مساعدة أكاديمية', desc: 'معلومات المواد، الجداول، المتطلبات، والموارد الأكاديمية.' },
      { icon: Shield,   title: 'آمن وخاص',         desc: 'محادثاتك مشفرة وسرية تماماً.' },
      { icon: Users,    title: 'للطلاب أولاً',     desc: 'مصمم خصيصاً لطلاب الجامعة بذكاء اصطناعي واعٍ بالسياق.' },
    ],
    faqs: [
      'ما هي متطلبات التخرج؟',
      'كيف أسجل للفصل القادم؟',
      'متى مواعيد الامتحانات النهائية؟',
      'كيف أتقدم للمساعدة المالية؟',
    ],
    bubbles: ['كيف أسجل؟', 'جدول الامتحانات؟', 'مواعيد المكتبة؟'],
  },
};

function AnimatedBot({ bubbles }) {
  return (
    <div className="relative flex items-center justify-center">
      {}
      <div className="absolute w-64 h-64 rounded-full"
        style={{ border: '1px solid rgba(255,255,255,0.15)', animation: 'spin 22s linear infinite' }} />
      <div className="absolute w-48 h-48 rounded-full"
        style={{ border: '1px dashed rgba(255,200,210,0.2)', animation: 'spin 16s linear infinite reverse' }} />

      {}
      <div className="absolute w-44 h-44 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,180,190,0.25) 0%, transparent 70%)',
          filter: 'blur(18px)',
          animation: 'pulse 3s ease-in-out infinite',
        }} />

      {}
      <div className="relative w-28 h-28 rounded-3xl flex items-center justify-center"
        style={{
          background: 'rgba(255,255,255,0.12)',
          border: '1px solid rgba(255,255,255,0.25)',
          boxShadow: '0 0 40px rgba(255,180,190,0.3), inset 0 0 30px rgba(255,255,255,0.05)',
          animation: 'float 6s ease-in-out infinite',
        }}>
        <Cpu size={52} className="text-white" style={{ filter: 'drop-shadow(0 0 8px rgba(255,220,225,0.9))' }} />
      </div>

      {}
      {[
        { i: 0, x: -165, y: -55, delay: '0s' },
        { i: 1, x: 130,  y: -38, delay: '1s' },
        { i: 2, x: -145, y:  80, delay: '2s' },
      ].map((b) => (
        <div
          key={b.i}
          className="absolute glass-on-dark rounded-xl px-3 py-1.5 text-xs text-white/80 whitespace-nowrap"
          style={{
            left: `calc(50% + ${b.x}px)`,
            top:  `calc(50% + ${b.y}px)`,
            transform: 'translate(-50%, -50%)',
            animation: `float 5s ease-in-out infinite ${b.delay}`,
          }}
        >
          {bubbles[b.i]}
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { lang, toggle } = useLang();
  const { dark, toggle: toggleTheme } = useTheme();
  const [currentFaq, setCurrentFaq] = useState(0);
  const [stats, setStats] = useState(null);
  const t = content[lang];

  useEffect(() => { setCurrentFaq(0); }, [lang]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentFaq((p) => (p + 1) % t.faqs.length), 2500);
    return () => clearInterval(timer);
  }, [lang, t.faqs.length]);

  useEffect(() => {
    fetch(`${API_BASE}/api/analytics/summary`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setStats(data); })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen overflow-hidden" dir={t.dir}>

      {}
      <div className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #6B1224 0%, #8E1F33 45%, #9B283C 100%)' }}>
        <ParticleBackground dark />
        <NeonGrid dark />

        {}
        <nav className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)' }}>
              <Cpu size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl text-white tracking-tight">
              Uni<span className="gradient-text-light">AI</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/about')}
              className="px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white transition-colors"
            >
              {lang === 'ar' ? 'عن الفريق' : 'About Us'}
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white transition-colors"
            >
              {t.signIn}
            </button>
            <button
              onClick={toggle}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold glass-on-dark text-white
                hover:bg-white/15 transition-all duration-300 active:scale-95"
            >
              <Globe size={14} />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button
              onClick={toggleTheme}
              className="w-9 h-9 flex items-center justify-center rounded-xl glass-on-dark text-white hover:bg-white/15 transition-all duration-300"
              title={dark ? 'Light mode' : 'Dark mode'}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </nav>

        {}
        <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 pt-14 pb-28">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="page-enter">
              {}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-on-dark text-xs text-white/75 mb-7">
                <div className="w-2 h-2 rounded-full bg-white/80 animate-pulse" />
                {t.badge}
              </div>

              {}
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6 text-white">
                {t.heroLine1}{' '}
                <span className="gradient-text-light text-glow-white">{t.heroHighlight}</span>
                <br />
                {t.heroLine2}
              </h1>

              <p className="text-lg text-white/65 leading-relaxed mb-8 max-w-lg">
                {t.heroDesc}
              </p>

              {}
              <div className="glass-on-dark rounded-xl px-4 py-3 mb-8 flex items-center gap-3">
                <MessageSquare size={16} className="text-white/60 flex-shrink-0" />
                <p className="text-sm text-white/75 transition-all duration-500" key={`${lang}-${currentFaq}`}>
                  "{t.faqs[currentFaq]}"
                </p>
              </div>

              {}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate('/login')}
                  className="btn-pulse flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-base
                    bg-white text-[#8E1F33] hover:bg-white/90
                    shadow-lg transition-all duration-300 active:scale-95"
                >
                  {t.startChatting} <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-base
                    glass-on-dark text-white hover:bg-white/15
                    transition-all duration-300 active:scale-95"
                >
                  <GraduationCap size={18} />{t.learnMore}
                </button>
              </div>
            </div>

            {}
            <div className="hidden lg:flex items-center justify-center">
              <div style={{ width: 380, height: 380 }}>
                <AnimatedBot bubbles={t.bubbles} />
              </div>
            </div>
          </div>

          {}
          <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: stats ? stats.total_users.toLocaleString()        : '—', label: t.statLabels[0] },
              { value: stats ? stats.total_queries.toLocaleString()      : '—', label: t.statLabels[1] },
              { value: stats ? stats.total_faqs.toLocaleString()         : '—', label: t.statLabels[2] },
              { value: stats ? `${stats.resolution_rate}%`               : '—', label: t.statLabels[3] },
            ].map((s) => (
              <div key={s.label}
                className="glass-on-dark rounded-2xl px-6 py-5 text-center hover:bg-white/12 transition-all duration-300 group">
                <div className="text-3xl font-bold text-white group-hover:text-glow-white transition-all">{s.value}</div>
                <div className="text-sm text-white/55 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 60 }}>
            <path d="M0 60L1440 60L1440 20C1200 60 960 0 720 20C480 40 240 0 0 20Z" fill={dark ? '#0D0D0D' : '#F2F2F2'} />
          </svg>
        </div>
      </div>

      {}
      <section className="relative bg-[#F2F2F2] dark:bg-[#0D0D0D] max-w-7xl mx-auto px-6 sm:px-12 py-24">
        <NeonGrid />
        <div className="text-center mb-14 relative z-10">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#9B283C]/10 text-[#9B283C] mb-4 tracking-wide uppercase">
            {t.whyTitle} UniAI
          </span>
          <h2 className="text-4xl font-bold text-[#111111] dark:text-white mb-3">
            {t.whyTitle} <span className="gradient-text">UniAI</span>?
          </h2>
          <p className="text-gray-500 dark:text-zinc-400 max-w-xl mx-auto">{t.whySub}</p>
        </div>

        <div className="relative z-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.features.map((f) => (
            <div key={f.title}
              className="bg-white dark:bg-[#161616] rounded-2xl p-6 shadow-card hover:shadow-card-hover
                border border-gray-100 dark:border-white/[0.07]
                hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                style={{ background: 'linear-gradient(135deg, #9B283C 0%, #C84B5C 100%)' }}>
                <f.icon size={20} className="text-white" />
              </div>
              <h3 className="font-semibold text-[#111111] dark:text-white mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {}
      <section className="relative overflow-hidden py-24 text-center"
        style={{ background: 'linear-gradient(135deg, #8E1F33 0%, #9B283C 60%, #C84B5C 100%)' }}>
        <NeonGrid dark />
        <div className="relative z-10 max-w-3xl mx-auto px-6">
          <div className="flex justify-center mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={20} className="text-white/80 fill-white/80 mx-0.5" />
            ))}
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            {t.ctaTitle} <span className="gradient-text-light">{t.ctaHighlight}</span>{t.ctaTitleEnd}
          </h2>
          <p className="text-white/65 mb-8 text-lg">{t.ctaSub}</p>
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 px-10 py-4 rounded-xl font-semibold text-lg
              bg-white text-[#8E1F33] hover:bg-white/90 shadow-meu btn-pulse
              transition-all duration-300 active:scale-95"
          >
            {t.ctaBtn} <ChevronRight size={20} />
          </button>
        </div>
      </section>

      {}
      <footer className="bg-white dark:bg-[#0D0D0D]">
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #9B283C, transparent)' }} />
        <div className="py-6 text-center">
          <p className="text-sm font-bold tracking-widest uppercase mb-1"
            style={{ background: 'linear-gradient(135deg, #8E1F33, #C84B5C)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {t.dir === 'rtl' ? 'RAG RAGNER' : 'RAG RAGNER'}
          </p>
          <p className="text-[11px] text-gray-400 dark:text-zinc-600 tracking-wide">
            {t.dir === 'rtl' ? 'صنع بواسطة RAG RAGNER · جميع الحقوق محفوظة © 2026' : 'Made by RAG RAGNER · © 2026 All rights reserved'}
          </p>
        </div>
      </footer>
    </div>
  );
}
