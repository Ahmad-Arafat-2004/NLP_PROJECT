import { useState, useEffect } from 'react';
import { useLang } from '../../context/LanguageContext';

const API_BASE = 'http://localhost:8000';

export default function SuggestedQuestions({ onSelect }) {
  const { lang } = useLang();
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/api/faqs/?active_only=true`)
      .then(r => r.ok ? r.json() : [])
      .then(faqs => {
        const q = faqs
          .slice(0, 6)
          .map(f => lang === 'ar' ? f.question_ar : (f.question_en || f.question_ar));
        setQuestions(q);
      })
      .catch(() => {});
  }, [lang]);

  if (questions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {questions.map((q) => (
        <button
          key={q}
          onClick={() => onSelect(q)}
          className="px-3 py-1.5 text-xs rounded-full
            bg-white dark:bg-[#1E1E1E]
            border border-gray-200 dark:border-white/10
            text-gray-600 dark:text-zinc-400
            hover:border-[#9B283C] hover:text-[#9B283C] hover:bg-red-50
            dark:hover:border-[#9B283C]/60 dark:hover:text-[#FFB4BE] dark:hover:bg-[#9B283C]/10
            shadow-sm transition-all duration-200 active:scale-95"
        >
          {q}
        </button>
      ))}
    </div>
  );
}
