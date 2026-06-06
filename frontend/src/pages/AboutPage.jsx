import { useNavigate } from 'react-router-dom';
import { Cpu, ArrowLeft, ArrowRight, Globe, Sun, Moon, Brain, Code2 } from 'lucide-react';
import ahmadImg from '../assets/ahmad2.jpg';
import abdImg from '../assets/Abd.jpeg';
import ParticleBackground from '../components/ui/ParticleBackground';
import NeonGrid from '../components/ui/NeonGrid';
import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const content = {
  en: {
    dir: 'ltr',
    back: 'Back',
    badge: 'Meet the Team',
    title: 'The Minds Behind',
    titleHighlight: 'UniAI',
    subtitle: 'Two computer science students at Middle East University, passionate about AI and building tools that make student life easier.',
    projectTitle: 'About the Project',
    projectDesc: 'UniAI is a bilingual Arabic/English AI chatbot built as an NLP course project under the supervision of Dr. Maria Yousef. It combines a fine-tuned Qwen2.5-3B language model with a RAG pipeline to answer university-related questions accurately.',
    techTitle: 'Tech Stack',
    photoPlaceholder: 'Photo',
    supervised: 'Supervised by',
    supervisor: 'Dr. Maria Yousef',
    course: 'NLP Course - Middle East University',
    members: [
      {
        name: 'Ahmad Arafat',
        role: 'Full-Stack & AI Developer',
        id: '202220358',
        img: ahmadImg,
        imgPos: 'center',
        desc: 'Responsible for the React frontend, FastAPI backend, database design, LLM fine-tuning with QLoRA, and the RAG retrieval pipeline.',
        skills: ['React', 'FastAPI', 'Python', 'LLM Fine-tuning', 'RAG', 'SQLite'],
      },
      {
        name: 'Abedul Rahman Al-Naser',
        role: 'AI & NLP Developer',
        id: '202120250',
        img: abdImg,
        imgPos: 'object-center',
        desc: 'Contributed to the NLP pipeline, dataset preparation, and model evaluation. Helped design the synthetic training data and validate Arabic language understanding.',
        skills: ['NLP', 'Python', 'Data Collection', 'Model Evaluation', 'Arabic NLP'],
      },
    ],
  },
  ar: {
    dir: 'rtl',
    back: 'رجوع',
    badge: 'تعرّف على الفريق',
    title: 'العقول خلف',
    titleHighlight: 'UniAI',
    subtitle: 'طالبان في تخصص علم الحاسوب بجامعة الشرق الأوسط، شغوفان بالذكاء الاصطناعي وبناء أدوات تُيسّر الحياة الجامعية.',
    projectTitle: 'عن المشروع',
    projectDesc: 'UniAI روبوت محادثة ثنائي اللغة مبني كمشروع لمساق NLP تحت إشراف الدكتورة ماريا يوسف. يجمع بين نموذج Qwen2.5-3B المضبوط وبيبلاين RAG للإجابة على الأسئلة الجامعية بدقة.',
    techTitle: 'التقنيات المستخدمة',
    photoPlaceholder: 'صورة',
    supervised: 'بإشراف',
    supervisor: 'د. ماريا يوسف',
    course: 'مساق معالجة اللغة الطبيعية - جامعة الشرق الأوسط',
    members: [
      {
        name: 'أحمد عرفات',
        role: 'مطوّر Full-Stack وذكاء اصطناعي',
        id: '202220358',
        img: ahmadImg,
        imgPos: 'center',
        desc: 'مسؤول عن واجهة React الأمامية، وخادم FastAPI الخلفي، وتصميم قاعدة البيانات، وضبط النموذج اللغوي بـ QLoRA، وبيبلاين الاسترجاع RAG.',
        skills: ['React', 'FastAPI', 'Python', 'ضبط النماذج', 'RAG', 'SQLite'],
      },
      {
        name: 'عبد الرحمن الناصر',
        role: 'مطوّر ذكاء اصطناعي ومعالجة لغوية',
        id: '202120250',
        img: abdImg,
        imgPos: 'object-center',
        desc: 'أسهم في بيبلاين معالجة اللغة الطبيعية، وإعداد مجموعة البيانات، وتقييم النموذج. ساعد في تصميم بيانات التدريب الاصطناعية.',
        skills: ['NLP', 'Python', 'جمع البيانات', 'تقييم النماذج', 'Arabic NLP'],
      },
    ],
  },
};

const tech = ['React + Vite', 'FastAPI', 'SQLite', 'Qwen2.5-3B', 'QLoRA', 'RAG Pipeline', 'Tailwind CSS', 'Python'];

export default function AboutPage() {
  const navigate = useNavigate();
  const { lang, toggle } = useLang();
  const { dark, toggle: toggleTheme } = useTheme();
  const t = content[lang];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0D0D0D] transition-colors duration-300" dir={t.dir}>

      {}
      <div className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #6B1224 0%, #8E1F33 45%, #9B283C 100%)' }}>
        <ParticleBackground dark />
        <NeonGrid dark />

        <nav className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)' }}>
              <Cpu size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl text-white tracking-tight">
              Uni<span style={{ color: '#FFB3BE' }}>AI</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-white/80 hover:text-white transition-colors">
              {lang === 'ar' ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
              {t.back}
            </button>
            <button onClick={toggle}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:bg-white/15 transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <Globe size={14} />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button onClick={toggleTheme}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-all"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </nav>

        <div className="relative z-10 text-center px-6 pt-10 pb-24">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-5"
            style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,220,225,0.9)' }}>
            <Brain size={13} />
            {t.badge}
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3 leading-tight">
            {t.title} <span style={{ color: '#FFB3BE' }}>{t.titleHighlight}</span>
          </h1>
          <p className="text-sm text-white/65 max-w-lg mx-auto leading-relaxed">{t.subtitle}</p>
        </div>
      </div>

      {}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-12 relative z-10 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          {t.members.map((member, i) => (
            <div key={i}
              className="bg-white dark:bg-[#141414] rounded-3xl shadow-xl border border-gray-100 dark:border-white/[0.06] overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">

              {}
              <div className="w-full flex justify-center py-7"
                style={{ background: 'linear-gradient(135deg, #6B1224 0%, #9B283C 100%)' }}>
                <div className="w-32 h-32 rounded-full overflow-hidden"
                  style={{ border: '3px solid rgba(255,255,255,0.3)', boxShadow: '0 0 30px rgba(0,0,0,0.3)' }}>
                  <img src={member.img} alt={member.name}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: member.imgPos || 'center' }} />
                </div>
              </div>

              {}
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{member.name}</h2>
                <p className="text-sm font-semibold mt-0.5 mb-1" style={{ color: '#9B283C' }}>{member.role}</p>
                <p className="text-xs text-gray-400 dark:text-zinc-500 font-mono mb-3">{member.id}</p>
                <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mb-4">{member.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {member.skills.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded-lg text-xs font-medium"
                      style={{ background: 'rgba(155,40,60,0.08)', color: '#9B283C', border: '1px solid rgba(155,40,60,0.15)' }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {}
        <div className="bg-white dark:bg-[#141414] rounded-3xl border border-gray-100 dark:border-white/[0.06] p-7 shadow-lg mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(155,40,60,0.08)' }}>
              <Code2 size={18} style={{ color: '#9B283C' }} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t.projectTitle}</h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mb-5">{t.projectDesc}</p>
          <p className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-3">{t.techTitle}</p>
          <div className="flex flex-wrap gap-2">
            {tech.map(item => (
              <span key={item}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-gray-50 dark:bg-white/[0.04] text-gray-700 dark:text-zinc-300 border border-gray-200 dark:border-white/10">
                {item}
              </span>
            ))}
          </div>
        </div>

        {}
        <div className="text-center py-4">
          <p className="text-xs text-gray-400 dark:text-zinc-600">{t.supervised}</p>
          <p className="text-base font-semibold text-gray-700 dark:text-zinc-300 mt-0.5">{t.supervisor}</p>
          <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5">{t.course}</p>
        </div>
      </div>

    </div>
  );
}
