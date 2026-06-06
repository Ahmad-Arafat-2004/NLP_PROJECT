import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle,
  error:   XCircle,
  warning: AlertTriangle,
  info:    Info,
};

const STYLES = {
  success: { bar: '#22c55e', icon: '#22c55e', bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800/40', text: 'text-green-800 dark:text-green-300' },
  error:   { bar: '#ef4444', icon: '#ef4444', bg: 'bg-red-50 dark:bg-red-900/20',     border: 'border-red-200 dark:border-red-800/40',   text: 'text-red-800 dark:text-red-300' },
  warning: { bar: '#f59e0b', icon: '#f59e0b', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800/40', text: 'text-amber-800 dark:text-amber-300' },
  info:    { bar: '#9B283C', icon: '#9B283C', bg: 'bg-rose-50 dark:bg-[#9B283C]/10',  border: 'border-rose-200 dark:border-[#9B283C]/30',  text: 'text-rose-800 dark:text-rose-300' },
};

const DURATION = 3500;

function ToastItem({ toast, onRemove }) {
  const s = STYLES[toast.type];
  const Icon = ICONS[toast.type];
  const [progress, setProgress] = useState(100);
  const intervalRef = useRef(null);

  useEffect(() => {
    const start = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.max(0, 100 - (elapsed / DURATION) * 100);
      setProgress(pct);
      if (pct === 0) clearInterval(intervalRef.current);
    }, 30);
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <div className={`relative flex items-start gap-3 w-full max-w-sm rounded-2xl border px-4 py-3 shadow-lg overflow-hidden
      ${s.bg} ${s.border}
      animate-slide-in-right`}
      style={{ backdropFilter: 'blur(8px)' }}>
      {}
      <div className="absolute bottom-0 left-0 h-[2px] transition-all duration-100 rounded-full"
        style={{ width: `${progress}%`, background: s.bar }} />

      <Icon size={17} className="flex-shrink-0 mt-0.5" style={{ color: s.icon }} />
      <p className={`flex-1 text-sm font-medium leading-snug ${s.text}`}>{toast.message}</p>
      <button onClick={() => onRemove(toast.id)}
        className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity mt-0.5">
        <X size={14} className={s.text} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts(p => p.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => remove(id), DURATION + 300);
  }, [remove]);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {}
      <div className="fixed top-20 right-4 z-[200] flex flex-col gap-2 pointer-events-none"
        style={{ maxWidth: 360 }}>
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={remove} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
