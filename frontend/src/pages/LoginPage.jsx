import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Cpu, ArrowRight, Lock, User, ArrowLeft, Globe, CheckCircle, Sun, Moon, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import ParticleBackground from '../components/ui/ParticleBackground';
import NeonGrid from '../components/ui/NeonGrid';

const API_BASE = 'http://localhost:8000';

const t = {
  en: {
    welcome: 'Welcome back',
    subtitle: 'Sign in to your student account',
    registerTitle: 'Create account',
    registerSubtitle: 'Register with your student ID',
    idLabel: 'Student ID',
    idPlaceholder: 'Enter your ID',
    nameLabel: 'Full Name',
    namePlaceholder: 'Enter your full name',
    passLabel: 'Password',
    passPlaceholder: 'Enter your password',
    confirmPassLabel: 'Confirm Password',
    confirmPassPlaceholder: 'Re-enter your password',
    remember: 'Remember me',
    forgot: 'Forgot password?',
    submit: 'Sign In',
    registerSubmit: 'Create Account',
    submitting: 'Signing in...',
    registering: 'Creating account...',
    error: 'Please fill in all fields.',
    wrongCredentials: 'Incorrect ID or password.',
    passwordMismatch: 'Passwords do not match.',
    switchToRegister: "Don't have an account? Register",
    switchToLogin: 'Already have an account? Sign in',
    back: 'Back',
  },
  ar: {
    welcome: 'مرحباً بعودتك',
    subtitle: 'سجّل دخولك إلى حساب الطالب',
    registerTitle: 'إنشاء حساب',
    registerSubtitle: 'سجّل بالرقم الجامعي الخاص بك',
    idLabel: 'الرقم الجامعي',
    idPlaceholder: 'أدخل رقمك الجامعي',
    nameLabel: 'الاسم الكامل',
    namePlaceholder: 'أدخل اسمك الكامل',
    passLabel: 'كلمة المرور',
    passPlaceholder: 'أدخل كلمة المرور',
    confirmPassLabel: 'تأكيد كلمة المرور',
    confirmPassPlaceholder: 'أعد إدخال كلمة المرور',
    remember: 'تذكّرني',
    forgot: 'نسيت كلمة المرور؟',
    submit: 'تسجيل الدخول',
    registerSubmit: 'إنشاء الحساب',
    submitting: 'جارٍ التسجيل...',
    registering: 'جارٍ إنشاء الحساب...',
    error: 'يرجى ملء جميع الحقول.',
    wrongCredentials: 'الرقم الجامعي أو كلمة المرور غير صحيحة.',
    passwordMismatch: 'كلمتا المرور غير متطابقتان.',
    switchToRegister: 'ليس لديك حساب؟ سجّل الآن',
    switchToLogin: 'لديك حساب بالفعل؟ سجّل دخولك',
    back: 'رجوع',
  },
};

export default function LoginPage() {
  const { login } = useAuth();
  const { lang, toggle } = useLang();
  const { dark, toggle: toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const tr = t[lang];

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ id: '', name: '', password: '', confirm: '', remember: false });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setForm({ id: '', name: '', password: '', confirm: '', remember: false });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.id || !form.password) { setError(tr.error); return; }
    if (form.id.length !== 9) {
      const msg = lang === 'ar' ? 'الرقم الجامعي يجب أن يكون 9 أرقام' : 'University ID must be exactly 9 digits';
      setError(msg); return;
    }
    setLoading(true);
    try {
      const result = await login(form.id, form.password);
      if (result.success) {
        setSuccess(true);
        toast(lang === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Signed in successfully', 'success');
        setTimeout(() => navigate(result.role === 'admin' ? '/admin' : '/chat'), 1000);
      } else {
        const msg = result.message || tr.wrongCredentials;
        setError(msg);
        toast(msg, 'error');
      }
    } catch {
      setError(tr.wrongCredentials);
      toast(tr.wrongCredentials, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.id || !form.name || !form.password || !form.confirm) { setError(tr.error); return; }
    if (form.id.length !== 9) {
      const msg = lang === 'ar' ? 'الرقم الجامعي يجب أن يكون 9 أرقام' : 'University ID must be exactly 9 digits';
      setError(msg); return;
    }
    if (form.password !== form.confirm) { setError(tr.passwordMismatch); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: form.id, name: form.name, password: form.password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
        toast(lang === 'ar' ? 'تم إنشاء الحساب بنجاح!' : 'Account created successfully!', 'success');
        const result = await login(form.id, form.password);
        setTimeout(() => navigate(result?.role === 'admin' ? '/admin' : '/chat'), 1000);
      } else {
        const msg = data.detail || tr.error;
        setError(msg);
        toast(msg, 'error');
      }
    } catch {
      const msg = lang === 'ar' ? 'تعذّر الاتصال بالخادم' : 'Cannot connect to server';
      setError(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all";

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {}
      {success && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl
          bg-green-50 border border-green-200 text-green-700 shadow-card animate-fade-in">
          <CheckCircle size={18} />
          <span className="text-sm font-medium">
            {mode === 'register'
              ? (lang === 'ar' ? 'تم إنشاء الحساب بنجاح!' : 'Account created successfully!')
              : (lang === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Sign in successful!')}
          </span>
        </div>
      )}

      {}
      <div className="hidden lg:flex flex-col justify-between w-[45%] min-h-screen py-12 px-14 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #6B1224 0%, #8E1F33 45%, #9B283C 100%)' }}>
        <NeonGrid dark />
        <ParticleBackground dark />

        <Link to="/" className="flex items-center gap-2.5 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Cpu size={18} className="text-white" />
          </div>
          <span className="font-bold text-xl text-white tracking-tight">MEU <span className="text-white/60 font-normal text-base">AI</span></span>
        </Link>

        <div className="relative z-10">
          <div className="w-28 h-28 rounded-3xl glass-on-dark flex items-center justify-center mb-10"
            style={{ animation: 'float 6s ease-in-out infinite' }}>
            <Cpu size={52} className="text-white" style={{ filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.5))' }} />
          </div>
          <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
            Middle East<br />
            <span className="gradient-text-light">University AI</span>
          </h2>
          <p className="text-white/60 text-lg leading-relaxed max-w-sm">
            {lang === 'en'
              ? 'Your intelligent assistant for Middle East University. Ask anything, anytime.'
              : 'مساعدك الذكي لجامعة الشرق الأوسط. اسأل أي شيء، في أي وقت.'}
          </p>
          <div className="mt-10 space-y-4">
            {(lang === 'en'
              ? ['Instant academic information', 'Course & schedule assistance', 'Campus resources & guidance']
              : ['معلومات أكاديمية فورية', 'مساعدة في المواد والجداول', 'إرشاد وموارد الحرم الجامعي']
            ).map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white/20 border border-white/30 flex items-center justify-center flex-shrink-0">
                  <ArrowRight size={10} className="text-white" />
                </div>
                <span className="text-white/75 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/30 text-xs relative z-10">© 2026 MEU AI — Middle East University</p>
      </div>

      {}
      <div className="flex-1 flex items-center justify-center px-6 bg-[#F2F2F2] dark:bg-[#0D0D0D] relative">
        <div className="absolute inset-0 neon-grid opacity-50 pointer-events-none" />

        <div className="relative z-10 w-full max-w-md">
          <div className="bg-white dark:bg-[#161616] rounded-3xl p-8 sm:p-10 shadow-card border border-gray-100 dark:border-white/[0.07]">

            {}
            <div className="flex items-center justify-between mb-8">
              <button onClick={() => navigate('/')}
                className="flex items-center gap-2 text-sm text-gray-400 dark:text-zinc-500 hover:text-gray-700 dark:hover:text-zinc-200 transition-colors group">
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                {tr.back}
              </button>
              <div className="flex items-center gap-2">
                <button onClick={toggle}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 text-xs text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200 transition-all">
                  <Globe size={13} />
                  {lang === 'en' ? 'العربية' : 'English'}
                </button>
                <button onClick={toggleTheme}
                  className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200 transition-all">
                  {dark ? <Sun size={14} /> : <Moon size={14} />}
                </button>
              </div>
            </div>

            {}
            <div className="flex lg:hidden items-center gap-2.5 mb-8">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #8E1F33, #9B283C)' }}>
                <Cpu size={18} className="text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">MEU <span className="text-gray-400 font-normal text-base">AI</span></span>
            </div>

            {}
            <div className="flex rounded-xl bg-gray-100 dark:bg-[#1E1E1E] p-1 mb-8">
              <button
                onClick={() => switchMode('login')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'login'
                    ? 'bg-white dark:bg-[#2A2A2A] text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'
                }`}>
                <User size={14} />
                {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
              </button>
              <button
                onClick={() => switchMode('register')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'register'
                    ? 'bg-white dark:bg-[#2A2A2A] text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'
                }`}>
                <UserPlus size={14} />
                {lang === 'ar' ? 'حساب جديد' : 'Register'}
              </button>
            </div>

            {}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                {mode === 'login' ? tr.welcome : tr.registerTitle}
              </h1>
              <p className="text-gray-400 dark:text-zinc-500 text-sm">
                {mode === 'login' ? tr.subtitle : tr.registerSubtitle}
              </p>
            </div>

            {}
            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-500 mb-2">{tr.idLabel}</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
                    <input type="text" inputMode="numeric" placeholder={tr.idPlaceholder} value={form.id}
                      onChange={e => setForm({ ...form, id: e.target.value.replace(/\D/g, '').slice(0, 9) })}
                      className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-500 mb-2">{tr.passLabel}</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
                    <input type={showPass ? 'text' : 'password'} placeholder={tr.passPlaceholder} value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      className="w-full pl-10 pr-10 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all" />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors">
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div onClick={() => setForm({ ...form, remember: !form.remember })}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${form.remember ? 'border-meu-red' : 'border-gray-300 group-hover:border-gray-400'}`}
                      style={form.remember ? { background: '#9B283C', borderColor: '#9B283C' } : {}}>
                      {form.remember && (
                        <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                          <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 dark:text-zinc-500">{tr.remember}</span>
                  </label>
                  <button type="button" className="text-xs hover:opacity-70 transition-opacity font-medium" style={{ color: '#9B283C' }}>
                    {tr.forgot}
                  </button>
                </div>
                {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-xl px-4 py-2.5 text-sm text-red-600 dark:text-red-400">{error}</div>}
                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-base text-white transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed btn-pulse"
                  style={{ background: 'linear-gradient(135deg, #8E1F33 0%, #9B283C 50%, #C84B5C 100%)' }}>
                  {loading ? <><span className="w-4 h-4 spinner" />{tr.submitting}</> : <>{tr.submit}<ArrowRight size={16} /></>}
                </button>
              </form>
            )}

            {}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-500 mb-2">{tr.idLabel}</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
                    <input type="text" inputMode="numeric" placeholder={tr.idPlaceholder} value={form.id}
                      onChange={e => setForm({ ...form, id: e.target.value.replace(/\D/g, '').slice(0, 9) })}
                      className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-500 mb-2">{tr.nameLabel}</label>
                  <div className="relative">
                    <UserPlus size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
                    <input type="text" placeholder={tr.namePlaceholder} value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-500 mb-2">{tr.passLabel}</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
                    <input type={showPass ? 'text' : 'password'} placeholder={tr.passPlaceholder} value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      className="w-full pl-10 pr-10 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all" />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors">
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-500 mb-2">{tr.confirmPassLabel}</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600" />
                    <input type={showConfirm ? 'text' : 'password'} placeholder={tr.confirmPassPlaceholder} value={form.confirm}
                      onChange={e => setForm({ ...form, confirm: e.target.value })}
                      className="w-full pl-10 pr-10 py-3 rounded-xl bg-gray-50 dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm placeholder-gray-300 dark:placeholder-zinc-600 focus:outline-none focus:border-[#9B283C] transition-all" />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 dark:text-zinc-600 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors">
                      {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-xl px-4 py-2.5 text-sm text-red-600 dark:text-red-400">{error}</div>}
                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-base text-white transition-all duration-300 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed btn-pulse"
                  style={{ background: 'linear-gradient(135deg, #8E1F33 0%, #9B283C 50%, #C84B5C 100%)' }}>
                  {loading ? <><span className="w-4 h-4 spinner" />{tr.registering}</> : <>{tr.registerSubmit}<ArrowRight size={16} /></>}
                </button>
              </form>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
