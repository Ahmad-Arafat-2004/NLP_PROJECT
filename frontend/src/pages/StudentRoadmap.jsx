import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, GraduationCap, BookX, Edit3, X, Save, CheckCircle } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import { useLang } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import descriptions from '../data/courseDescriptions';
import { MAJORS } from '../data/majors';
import './StudentRoadmap.css';

const RoadmapCS    = lazy(() => import('./RoadmapCS'));
const RoadmapSE    = lazy(() => import('./RoadmapSE'));
const RoadmapCYBER = lazy(() => import('./RoadmapCYBER'));
const RoadmapAI    = lazy(() => import('./RoadmapAI'));

export default function StudentRoadmap() {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useLang();
  const { user }  = useAuth();
  const { toast } = useToast();

  const majorKey     = `meu_major_${user?.id     ?? 'guest'}`;
  const failedKey    = `meu_failed_${user?.id    ?? 'guest'}`;
  const completedKey = `meu_completed_${user?.id ?? 'guest'}`;
  const API_BASE     = 'http://localhost:8000';

  const loadFailedLocal = () => {
    try { const s = localStorage.getItem(failedKey); return s ? new Set(JSON.parse(s)) : new Set(); }
    catch { return new Set(); }
  };
  const saveFailedLocal = (set) => localStorage.setItem(failedKey, JSON.stringify([...set]));

  const loadCompletedLocal = () => {
    try { const s = localStorage.getItem(completedKey); return s ? new Set(JSON.parse(s)) : new Set(); }
    catch { return new Set(); }
  };
  const saveCompletedLocal = (set) => localStorage.setItem(completedKey, JSON.stringify([...set]));

  const fetchFailedFromDB = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`${API_BASE}/api/courses/failed/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        const set = new Set(data.codes);
        setFailedCourses(set);
        saveFailedLocal(set);
      }
    } catch {}
  }, [user?.id]);

  const fetchCompletedFromDB = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`${API_BASE}/api/courses/completed/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        const set = new Set(data.codes);
        setCompletedCourses(set);
        saveCompletedLocal(set);
      }
    } catch {}
  }, [user?.id]);

  const saveFailedToDB = async (set) => {
    if (!user?.id) return;
    try {
      await fetch(`${API_BASE}/api/courses/failed/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course_codes: [...set] }),
      });
    } catch {}
  };

  const saveCompletedToDB = async (set) => {
    if (!user?.id) return;
    try {
      await fetch(`${API_BASE}/api/courses/completed/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course_codes: [...set] }),
      });
    } catch {}
  };
  const [userMajor, setUserMajor] = useState(() => localStorage.getItem(majorKey) || null);
  const [major,     setMajor]     = useState(() => localStorage.getItem(majorKey) || null);
  const [mode, setMode] = useState('view');
  const [failedCourses, setFailedCourses]       = useState(loadFailedLocal);
  const [completedCourses, setCompletedCourses] = useState(loadCompletedLocal);
  const [pendingCourses, setPendingCourses] = useState(new Set());
  const [visibleFailedCount,    setVisibleFailedCount]    = useState(0);
  const [visibleCompletedCount, setVisibleCompletedCount] = useState(0);
  const [tooltip, setTooltip] = useState(null);
  const containerRef = useRef(null);
  const pollRef = useRef(null);
  const hoverTimer = useRef(null);
  const tooltipRef = useRef(null);
  useEffect(() => { fetchFailedFromDB(); }, [fetchFailedFromDB]);
  useEffect(() => { fetchCompletedFromDB(); }, [fetchCompletedFromDB]);
  useEffect(() => {
    const handler = (e) => {
      const newCodes = e.detail?.completed ?? [];
      if (!newCodes.length) return;
      const codeSet = new Set(newCodes);
      const curCompleted = loadCompletedLocal();
      const curFailed    = loadFailedLocal();
      const nextCompleted = new Set([...curCompleted, ...codeSet]);
      const nextFailed    = new Set([...curFailed].filter(c => !codeSet.has(c)));

      setCompletedCourses(nextCompleted);
      setFailedCourses(nextFailed);
      saveCompletedLocal(nextCompleted);
      saveFailedLocal(nextFailed);
      saveCompletedToDB(nextCompleted);
      saveFailedToDB(nextFailed);

      toast(
        lang === 'ar'
          ? `تم تحديد ${newCodes.length} مادة كمُنجزة تلقائياً ✓`
          : `${newCodes.length} course(s) auto-marked as completed ✓`,
        'success'
      );
    };
    window.addEventListener('meu_courses_updated', handler);
    return () => window.removeEventListener('meu_courses_updated', handler);
  }, [lang]);
  useEffect(() => {
    if (location.state?.resetMajor) {
      setUserMajor(null);
      setMajor(null);
      setMode('view');
      setPendingCourses(new Set());
      navigate('/student', { replace: true, state: null });
    }
  }, [location.state?.resetMajor]);

  const applyCardAttrs = useCallback(() => {
    if (!containerRef.current) return;
    const showMarks = major === userMajor;
    const cards = containerRef.current.querySelectorAll('.course-card[data-code]');
    let fc = 0, cc = 0;
    cards.forEach((card) => {
      const code = card.dataset.code;
      const isCompleted = showMarks && completedCourses.has(code);
      const isFailed    = showMarks && !isCompleted && failedCourses.has(code);
      card.dataset.completed = isCompleted ? 'true' : 'false';
      card.dataset.failed    = isFailed    ? 'true' : 'false';
      card.dataset.pending   = pendingCourses.has(code) ? 'true' : 'false';
      if (isCompleted) cc++;
      if (isFailed)    fc++;
    });
    setVisibleFailedCount(fc);
    setVisibleCompletedCount(cc);
  }, [failedCourses, completedCourses, pendingCourses, major, userMajor]);
  useEffect(() => {
    if (!major) return;
    clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      const cards = containerRef.current?.querySelectorAll('.course-card[data-code]');
      if (cards && cards.length > 0) {
        clearInterval(pollRef.current);
        applyCardAttrs();
      }
    }, 100);
    return () => clearInterval(pollRef.current);
  }, [major, applyCardAttrs]);
  useEffect(() => {
    applyCardAttrs();
  }, [applyCardAttrs]);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleClick = (e) => {
      if (mode === 'view') return;
      const card = e.target.closest('.course-card[data-code]');
      if (!card) return;
      const code = card.dataset.code;
      if ((mode === 'select' || mode === 'edit') && completedCourses.has(code)) {
        toast(
          lang === 'ar'
            ? 'هذه المادة محددة كمُنجزة — احذفها من المنجزة أولاً'
            : 'This course is marked completed — remove it from completed first',
          'warning'
        );
        return;
      }
      if (mode === 'complete' && failedCourses.has(code) && !pendingCourses.has(code)) {
        toast(
          lang === 'ar'
            ? 'هذه المادة محددة كمقطوعة — سيتم نقلها لـ"منجزة" تلقائياً عند الحفظ'
            : 'This course is marked failed — it will move to completed on save',
          'info'
        );
      }

      setPendingCourses((prev) => {
        const next = new Set(prev);
        if (next.has(code)) next.delete(code); else next.add(code);
        return next;
      });
    };

    container.addEventListener('click', handleClick);
    return () => container.removeEventListener('click', handleClick);
  }, [mode, completedCourses, failedCourses, pendingCourses, lang]);
  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.dataset.mode = mode;
  }, [mode]);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onEnter = (e) => {
      const card = e.target.closest('.course-card[data-code]');
      if (!card) return;
      clearTimeout(hoverTimer.current);
      hoverTimer.current = setTimeout(() => {
        const code = card.dataset.code;
        const desc = descriptions[code];
        if (!desc) return;
        const nameEl = card.querySelector('.course-name-en');
        const name = nameEl?.textContent || code;
        const rect = card.getBoundingClientRect();
        setTooltip({ code, name, desc, rect });
      }, 3000);
    };

    const onLeave = (e) => {
      const card = e.target.closest('.course-card[data-code]');
      if (!card) return;
      clearTimeout(hoverTimer.current);
      if (!tooltipRef.current?.contains(e.relatedTarget)) {
        setTooltip(null);
      }
    };

    container.addEventListener('mouseenter', onEnter, true);
    container.addEventListener('mouseleave', onLeave, true);
    return () => {
      container.removeEventListener('mouseenter', onEnter, true);
      container.removeEventListener('mouseleave', onLeave, true);
      clearTimeout(hoverTimer.current);
    };
  }, [major]);
  const selectMajor = (id) => {
    const empty = new Set();
    setFailedCourses(empty);
    setCompletedCourses(empty);
    saveFailedLocal(empty);
    saveCompletedLocal(empty);
    saveFailedToDB(empty);
    saveCompletedToDB(empty);
    setPendingCourses(empty);
    setUserMajor(id);
    setMajor(id);
    localStorage.setItem(majorKey, id);
    const name = MAJORS.find(m => m.id === id)?.label[lang];
    toast(lang === 'ar' ? `تم تحديد تخصص ${name}` : `Major set to ${name}`, 'success');
  };
  const switchTab = (id) => {
    setMajor(id);
    setMode('view');
    setPendingCourses(new Set());
  };

  const isOwnMajor = major === userMajor;

  const handleStartSelect = () => {
    setPendingCourses(new Set());
    setMode('select');
  };

  const handleStartEdit = () => {
    setPendingCourses(new Set([...failedCourses].filter(c => !completedCourses.has(c))));
    setMode('edit');
  };

  const handleStartComplete = () => {
    setPendingCourses(new Set(completedCourses));
    setMode('complete');
  };

  const handleSave = () => {
    if (mode === 'complete') {
      const newCompleted = new Set(pendingCourses);
      const newFailed = new Set([...failedCourses].filter(c => !newCompleted.has(c)));
      setCompletedCourses(newCompleted);
      setFailedCourses(newFailed);
      saveCompletedLocal(newCompleted);
      saveFailedLocal(newFailed);
      saveCompletedToDB(newCompleted);
      saveFailedToDB(newFailed);
      setPendingCourses(new Set());
      setMode('view');
      toast(lang === 'ar' ? 'تم حفظ المواد المُنجزة بنجاح' : 'Completed courses saved', 'success');
    } else {
      const newFailed = new Set(pendingCourses);
      const newCompleted = new Set([...completedCourses].filter(c => !newFailed.has(c)));
      setFailedCourses(newFailed);
      setCompletedCourses(newCompleted);
      saveFailedLocal(newFailed);
      saveFailedToDB(newFailed);
      saveCompletedLocal(newCompleted);
      saveCompletedToDB(newCompleted);
      setPendingCourses(new Set());
      setMode('view');
      toast(lang === 'ar' ? 'تم حفظ المواد الراسبة بنجاح' : 'Failed courses saved successfully', 'success');
    }
  };

  const handleCancel = () => {
    setPendingCourses(new Set());
    setMode('view');
  };

  const failedCount    = visibleFailedCount;
  const completedCount = visibleCompletedCount;
  const pendingCount   = pendingCourses.size;
  if (!userMajor) {
    return (
      <div className="min-h-screen bg-[#F2F2F2] dark:bg-[#0D0D0D]" dir="rtl">
        <div className="absolute inset-0 neon-grid opacity-40 pointer-events-none" />
        <Navbar />
        <div className="major-selection-screen">
          <div className="selection-content">
            <div className="selection-icon">🎓</div>
            <h2 className="selection-title">
              {lang === 'ar' ? 'خارطة المساقات' : 'Course Roadmap'}
            </h2>
            <p className="selection-subtitle">
              {lang === 'ar'
                ? 'اختر تخصصك الدراسي لعرض مساقاتك وتتبع المواد المقطوعة'
                : 'Choose your major to view your courses and track failed ones'}
            </p>
            <div className="major-cards-grid">
              {MAJORS.map((m) => (
                <button key={m.id} className="major-card-item" onClick={() => selectMajor(m.id)}>
                  <span className="major-card-icon">{m.icon}</span>
                  <span className="major-card-label">{m.label[lang]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#F2F2F2] dark:bg-[#0D0D0D]" dir="rtl" onClick={() => setTooltip(null)}>
      <div className="absolute inset-0 neon-grid opacity-40 pointer-events-none" />
      <Navbar />

      <div className="roadmap-page">

        {}
        <div className="roadmap-page-header">
          <button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 dark:hover:text-zinc-200 mb-5 transition-colors group"
            dir="ltr"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            {lang === 'ar' ? 'رجوع' : 'Back'}
          </button>

          <div className="roadmap-title-row">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-1">
                <GraduationCap size={28} style={{ color: '#9B283C' }} />
                {lang === 'ar' ? <>خارطة<span className="gradient-text">المساقات</span></> : <>Course <span className="gradient-text">Roadmap</span></>}
              </h1>
              <p className="text-gray-400 dark:text-zinc-500 text-sm">
                {lang === 'ar' ? 'كلية تكنولوجيا المعلومات — تخصصك محدد، يمكنك عرض باقي التخصصات' : 'IT Faculty — your major is set, you can browse others'}
              </p>
            </div>

            <div className="major-selector">
              {MAJORS.map((m) => (
                <div
                  key={m.id}
                  className={'major-tab' + (major === m.id ? ' active' : '')}
                  onClick={() => switchTab(m.id)}
                >
                  <span className="tab-icon">{m.icon}</span>
                  <span>{m.label[lang]}</span>
                  {m.id === userMajor && (
                    <span className="your-major-badge">{lang === 'ar' ? 'تخصصك' : 'Yours'}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {}
        <div className="roadmap-layout">

          {}
          <div className="roadmap-container" ref={containerRef}>
            <Suspense fallback={<div style={{ textAlign: 'center', padding: '60px 0', color: '#9B283C' }}>جارٍ التحميل...</div>}>
              {major === 'CS'    && <RoadmapCS />}
              {major === 'SE'    && <RoadmapSE />}
              {major === 'CYBER' && <RoadmapCYBER />}
              {major === 'AI'    && <RoadmapAI />}
            </Suspense>
          </div>

          {}
          <div className="courses-banner">
            {!isOwnMajor ? (
              
              <div className="banner-view-only">
                <span className="view-only-icon">👁️</span>
                <p>{lang === 'ar' ? 'هذا التخصص للعرض فقط' : 'View only'}</p>
                <button className="banner-btn banner-btn-secondary" style={{ marginTop: 8 }} onClick={() => switchTab(userMajor)}>
                  {MAJORS.find(m => m.id === userMajor)?.icon} {lang === 'ar' ? 'عودة لتخصصي' : 'My Major'}
                </button>
              </div>
            ) : mode === 'view' ? (
              <>
                <div className="banner-header">
                  <CheckCircle size={20} className="banner-icon" style={{ color: '#16a34a' }} />
                  <span>{lang === 'ar' ? 'المواد المُنجزة' : 'Completed'}</span>
                </div>
                {completedCount > 0 && (
                  <div className="banner-count banner-count-completed">
                    <span className="count-num">{completedCount}</span>
                    <span className="count-label">{lang === 'ar' ? 'مادة منجزة' : 'done'}</span>
                  </div>
                )}
                <button className="banner-btn banner-btn-complete" onClick={handleStartComplete}>
                  <CheckCircle size={15} />
                  {lang === 'ar' ? 'تحديد المنجزة' : 'Mark Completed'}
                </button>

                <div className="banner-divider" />

                <div className="banner-header" style={{ marginTop: 4 }}>
                  <BookX size={18} className="banner-icon" />
                  <span>{lang === 'ar' ? 'المواد المقطوعة' : 'Failed'}</span>
                </div>
                {failedCount > 0 && (
                  <div className="banner-count">
                    <span className="count-num">{failedCount}</span>
                    <span className="count-label">{lang === 'ar' ? 'مادة' : 'courses'}</span>
                  </div>
                )}
                <button className="banner-btn banner-btn-primary" onClick={handleStartSelect}>
                  <BookX size={15} />
                  {lang === 'ar' ? 'تحديد المقطوعة' : 'Select Failed'}
                </button>
                <button className="banner-btn banner-btn-secondary" onClick={handleStartEdit} disabled={failedCount === 0}>
                  <Edit3 size={15} />
                  {lang === 'ar' ? 'تعديل المقطوعة' : 'Edit Failed'}
                </button>
              </>
            ) : (
              <>
                <div className="banner-header">
                  {mode === 'complete'
                    ? <CheckCircle size={20} className="banner-icon" style={{ color: '#16a34a' }} />
                    : mode === 'select' ? <BookX size={20} className="banner-icon" /> : <Edit3 size={20} className="banner-icon" />}
                  <span>
                    {mode === 'complete'
                      ? (lang === 'ar' ? 'تحديد المنجزة' : 'Mark Completed')
                      : mode === 'select' ? (lang === 'ar' ? 'تحديد المقطوعة' : 'Select Failed') : (lang === 'ar' ? 'تعديل المقطوعة' : 'Edit Failed')}
                  </span>
                </div>
                <p className="banner-hint">
                  {mode === 'complete'
                    ? (lang === 'ar' ? 'اضغط على المواد التي أنهيتها' : 'Tap courses you completed')
                    : mode === 'select'
                      ? (lang === 'ar' ? 'اضغط على المواد التي رسبت بها' : 'Tap courses you failed')
                      : (lang === 'ar' ? 'اضغط لإضافة أو إزالة' : 'Tap to add or remove')}
                </p>
                {pendingCount > 0 && (
                  <div className={`banner-count ${mode === 'complete' ? 'banner-count-completed' : 'banner-count-pending'}`}>
                    <span className="count-num">{pendingCount}</span>
                    <span className="count-label">{lang === 'ar' ? 'مادة' : 'courses'}</span>
                  </div>
                )}
                <button className={`banner-btn ${mode === 'complete' ? 'banner-btn-complete-save' : 'banner-btn-save'}`} onClick={handleSave}>
                  <Save size={15} />{lang === 'ar' ? 'حفظ' : 'Save'}
                </button>
                <button className="banner-btn banner-btn-cancel" onClick={handleCancel}>
                  <X size={15} />{lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
              </>
            )}
          </div>

        </div>

        <footer className="mt-10 bg-white dark:bg-[#0D0D0D]">
          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #9B283C, transparent)' }} />
          <div className="py-6 text-center">
            <p className="text-sm font-bold tracking-widest uppercase mb-1"
              style={{ background: 'linear-gradient(135deg, #8E1F33, #C84B5C)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {lang === 'ar' ? 'RAG RAGNER' : 'RAG RAGNER'}
            </p>
            <p className="text-[11px] text-gray-400 dark:text-zinc-600 tracking-wide">
              {lang === 'ar' ? 'صنع بواسطة RAG RAGNER · جميع الحقوق محفوظة © 2026' : 'Made by RAG RAGNER · © 2026 All rights reserved'}
            </p>
          </div>
        </footer>
      </div>

      {}
      {tooltip && (
        <div
          ref={tooltipRef}
          className="course-tooltip"
          style={{
            top: Math.min(tooltip.rect.bottom + window.scrollY + 8, window.scrollY + window.innerHeight - 200),
            left: Math.max(8, Math.min(tooltip.rect.left + window.scrollX, window.scrollX + window.innerWidth - 320)),
          }}
          onMouseLeave={() => setTooltip(null)}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="course-tooltip-name">{tooltip.name}</div>
          <div className="course-tooltip-code">{tooltip.code}</div>
          <p className="course-tooltip-desc">{lang === 'ar' ? tooltip.desc.ar : tooltip.desc.en}</p>
        </div>
      )}
    </div>
  );
}
