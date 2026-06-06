import os
os.environ["HF_HOME"] = r"D:\hf_cache"

import unsloth

import asyncio
import json
import re
import sys
import io
import threading
from contextlib import asynccontextmanager

import torch
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
from transformers import TextIteratorStreamer
from unsloth import FastLanguageModel

from rag_retriever import RAGRetriever
from database import init_db
from routes.auth import router as auth_router
from routes.faqs import router as faqs_router
from routes.chat_history import router as chat_history_router
from routes.analytics import router as analytics_router
from routes.courses import router as courses_router
from routes.notifications import router as notifications_router
MODEL_PATH = r"D:\NLP PROJECT\models\Qwen2.5-7B-Instruct-bnb-4bit"

tokenizer = None
model     = None
retriever = None
def load_llm():
    global tokenizer, model
    print("[LLM] Loading...")
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=MODEL_PATH,
        max_seq_length=2048,
        dtype=torch.float16,
        load_in_4bit=True,
    )
    FastLanguageModel.for_inference(model)
    print("[LLM] Ready")

def load_rag():
    global retriever
    try:
        retriever = RAGRetriever()
        print("[RAG] Ready")
    except Exception as e:
        retriever = None
        print(f"[RAG] Failed: {e}")

@asynccontextmanager
async def lifespan(app):
    init_db()
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, load_llm)
    await loop.run_in_executor(None, load_rag)
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(faqs_router)
app.include_router(chat_history_router)
app.include_router(analytics_router)
app.include_router(courses_router)
app.include_router(notifications_router)
class ChatRequest(BaseModel):
    messages: list[dict]
    completed_courses: Optional[list[str]] = None
    failed_courses:    Optional[list[str]] = None
    user_major:        Optional[str]       = None
SYSTEM_PROMPT = 

PLANNING_SYSTEM_ADDENDUM = 

GREETING = re.compile(r"(السلام|سلام|مرحبا|اهلا|هلا|أهلا|أهلاً|مرحباً|hello|hi\b|كيفك|كيف الحال|صباح الخير|مساء الخير|good morning|good evening)", re.IGNORECASE)
CJK      = re.compile(r"[一-鿿㐀-䶿]")

MAX_CONTEXT_CH = 1200
def trim_history(messages):
    return messages[-6:]

def build_context(results):
    lines, total = [], 0
    for r in results:
        line = f"- {r['text']}"
        if total + len(line) > MAX_CONTEXT_CH:
            break
        lines.append(line)
        total += len(line)
    return "\n".join(lines)

async def _yield(text):
    yield (json.dumps({"message": {"content": text}}) + "\n").encode()
def try_extract(question: str, results: list) -> str | None:
    
    if not results:
        return None

    q    = question
    top  = results[0]["text"]
    all_ = " ".join(r["text"] for r in results)
    if re.search(r"ساعات الخطة|الساعات الكلية|ساعات التخرج|كم ساعة (معتمدة )?(للتخرج|الخطة)|كم ساعة تخصص|كم عدد ساعات تخصص", q):
        m = re.search(r"عدد ساعات الخطة\s+(\d+)", all_)
        if not m:
            m = re.search(r"يتطلب\s+(\d+)\s+ساعة", all_)
        if not m:
            m = re.search(r"يحتاج\s+(\d+)\s+ساعة", all_)
        if not m:
            m = re.search(r"(\d{3,})\s+ساعة معتمدة", all_)
        if m:
            return f"{m.group(1)} ساعة معتمدة"
    if re.search(r"كم ساع|عدد الساعات|ساعات المساق", q):
        m = re.search(r"عدد الساعات[:\s]+(\d+)", all_)
        if m:
            return f"{m.group(1)} ساعات معتمدة"
        m = re.search(r"عدد ساعات الخطة\s+(\d{3,})", all_)
        if not m:
            m = re.search(r"يحتاج\s+(\d{3,})\s+ساعة معتمدة", all_)
        if m:
            return f"{m.group(1)} ساعة معتمدة"
    if re.search(r"(ما|ايش|شو)\s*(هو\s*)?رمز|رمز المساق|رقم المساق|كود المساق", q):
        m = re.search(r"رمز\s+([A-Z0-9]+)", top)
        if m:
            return f"رمز المساق: {m.group(1)}"
    if re.search(r"رسوم الساعة|رسم الساعة|كم الساعة", q) and not re.search(r"معدل|خصم|منحة|توجيهي|ثانوية", q):
        m = re.search(r"رسوم الساعة\s+(\d+)\s+دينار", top)
        if m and int(m.group(1)) > 0:
            return f"رسم الساعة {m.group(1)} دينار أردني"
        m = re.search(r"رسم الساعة الأصلي\s+(\d+)\s+دينار", top)
        if m and int(m.group(1)) > 0:
            return f"رسم الساعة الأصلي {m.group(1)} دينار أردني"
    if re.search(r"رسوم التدريب|رسم التدريب", q):
        for r in results:
            m = re.search(r"رسم تدريب ميداني[^—]*—[^:]*:\s*(\d+)\s+دينار", r["text"])
            if m:
                return f"رسم التدريب الميداني {m.group(1)} دينار أردني (مرة واحدة)"
    if re.search(r"كم رسوم|ما رسوم|ما هي رسوم|كم ثمن", q):
        m = re.search(r":\s*(\d+)\s+دينار", top)
        if m:
            return f"{m.group(1)} دينار أردني"
    if re.search(r"متطلب سابق|متطلب قبلي|شرط المساق|المتطلب القبلي", q):
        m = re.search(r"يجب إنهاء\s+(.+?)$", top, re.MULTILINE)
        if m:
            return f"المتطلب السابق: {m.group(1).strip()}"
        m = re.search(r"المتطلب السابق[:\s]+([^—\n]+)", top)
        if m:
            return f"المتطلب السابق: {m.group(1).strip()}"
    if re.search(r"(وقت|أوقات|مواعيد).*(مساق|مادة|محاضر)|متى.*محاضر", q):
        raw_times = re.findall(r"([\d]{2}:[\d]{2})_([\d]{2}:[\d]{2})", all_)
        valid = []
        seen  = set()
        for start, end in raw_times:
            sh, sm = int(start[:2]), int(start[3:])
            eh, em = int(end[:2]),   int(end[3:])
            dur = (eh * 60 + em) - (sh * 60 + sm)
            key = f"{start}_{end}"
            if 30 <= dur <= 240 and key not in seen:
                valid.append(f"{start}–{end}")
                seen.add(key)
        if valid:
            return "الأوقات المتاحة: " + " | ".join(valid[:5])
    if re.search(r"متى|موعد|تاريخ", q) and not re.search(r"مادة|تخصص", q):
        want_end   = bool(re.search(r"تنتهي|تنته|نهاية", q))
        want_start = bool(re.search(r"تبدأ|تبدا|يبدأ|يبدا|بداية|بدأ|بدا|ببدأ|ببدا|متى.*بدء|بدء", q))
        want_teaching = bool(re.search(r"تدريس|دراسة", q))
        for rr in results:
            t = rr["text"]
            chunk_end   = bool(re.search(r"نهاية|انتهاء", t))
            chunk_start = bool(re.search(r"بداية|بدء", t))
            chunk_withdrawal = "انسحاب" in t
            if chunk_withdrawal and "انسحاب" not in q:
                continue
            if want_teaching and re.search(r"اختبار|امتحان|نصف الفصل", t):
                continue
            if want_end and not chunk_end:
                continue
            if want_start and (not chunk_start or chunk_withdrawal):
                continue
            m = re.search(r"—\s*([\w\s]+\d{4})", t)
            if m:
                return m.group(1).strip()
            break
    if re.search(r"كم نقطة|نقاط علامة|تعادل.*نقطة", q):
        _grade_map = {"A": "أ", "B": "ب", "C": "ج", "D": "د", "F": "هـ"}
        grade_m = re.search(r"علامة\s+(\S+)", q)
        if grade_m:
            raw = grade_m.group(1)  # e.g. "B+" or "A-" or "أ" or "ب+"
            base    = raw.rstrip("+-")
            suffix  = raw[len(base):]
            ar_base = _grade_map.get(base.upper(), base)
            grade   = ar_base + suffix  # e.g. "ب+" or "أ-"
            if re.search(rf"علامة\s+{re.escape(raw)}\s+ناقص", q):
                grade = ar_base + "-"
            for r in results:
                m = re.search(
                    rf"علامة\s+{re.escape(grade)}\s+تعادل\s+([\d.]+)\s+نقطة",
                    r["text"]
                )
                if m:
                    return f"{m.group(1)} نقطة"
    if re.search(r"الحد ال[أا]دنى.*نجاح|[أا]دنى.*علامة.*نجاح|علامة.*نجاح.*مساق|نجاح.*مساق|أدنى.*معدل.*نجاح|معدل.*نجاح", q):
        for r in results:
            m = re.search(r"الحد الأدنى لعلامة النجاح[^\d]*([\d.]+%?)", r["text"])
            if m:
                return f"الحد الأدنى لعلامة النجاح في المساق هو {m.group(1)}"
    if re.search(r"الحد ال[أا]دنى للقبول|أقل معدل للقبول|[أا]دنى معدل", q):
        m = re.search(r"الحد الأدنى للقبول[^\d]*([\d.]+%?)", top)
        if m:
            return f"الحد الأدنى للقبول: {m.group(1)}"
    if re.search(r"ساعات الخطة|الساعات الكلية|ساعات التخرج|كم ساعة للتخرج", q):
        m = re.search(r"يتطلب\s+(\d+)\s+ساعة", all_)
        if not m:
            m = re.search(r"عدد ساعات الخطة\s+(\d+)", all_)
        if m:
            return f"{m.group(1)} ساعة معتمدة"
    if re.search(r"نسبة الخصم|كم الخصم|كم المنحة|خصم.*معدل|منحة.*معدل", q):
        pct_m = re.search(r"(\d+(?:\.\d+)?)\s*%?\s*(بالمئة|بالمية|بالمئه)?", q)
        if pct_m:
            val = float(pct_m.group(1))
            for r in results:
                t = r["text"]
                for rng_m in re.finditer(
                    r"خصم\s+(\d+)%\s+يتطلب معدل\s+([\d.]+)%[–-]([\d.]+)%", t
                ):
                    disc, lo, hi = rng_m.group(1), float(rng_m.group(2)), float(rng_m.group(3))
                    if lo <= val <= hi:
                        return f"نسبة الخصم للمعدل {val:.0f}% هي {disc}%"
                m98 = re.search(r"خصم\s+(\d+)%\s+يتطلب معدل\s+([\d.]+)%\s+فما فوق", t)
                if m98 and val >= float(m98.group(2)):
                    return f"نسبة الخصم للمعدل {val:.0f}% هي {m98.group(1)}%"
    if re.search(r"معدل الاحتفاظ|للاحتفاظ.*منحة|الاحتفاظ.*منحة|شرط.*منحة", q):
        for r in results:
            if "للاحتفاظ بالمنحة" in r["text"] and "خصم" in r["text"]:
                return r["text"].replace("في جامعة الشرق الأوسط: ", "")
    if re.search(r"كيف.*[أا]حسب.*معدل|حساب.*GPA|حساب.*معدل التراكمي|طريقة.*GPA", q):
        for r in results:
            if "يُضرب عدد ساعات" in r["text"] or "حساب المعدل التراكمي" in r["text"]:
                return r["text"].replace("في جامعة الشرق الأوسط: ", "")
    if re.search(r"تقدير.*معدل|معدل.*تقدير|معدل.*يعادل|يعني.*تقدير", q):
        gpa_m = re.search(r"(\d+\.\d+)", q)
        if gpa_m:
            val = float(gpa_m.group(1))
            for r in results:
                t = r["text"]
                m = re.search(r"المعدل\s+([\d.]+)-([\d.]+)\s+يعادل تقدير\s+(.+?)(?:\s*—|$)", t)
                if m:
                    lo, hi = min(float(m.group(1)), float(m.group(2))), max(float(m.group(1)), float(m.group(2)))
                    if lo <= val <= hi:
                        return f"المعدل {val} يعادل تقدير {m.group(3).strip()}"
    if re.search(r"[اأ]نذار|إنذار", q) and re.search(r"معدل|GPA|[اأ]دنى|تجنب", q):
        for r in results:
            if "2.5" in r["text"] and ("إنذار" in r["text"] or "ينذر" in r["text"] or "يُنذر" in r["text"]):
                return "الحد الأدنى للمعدل لتجنب الإنذار الأكاديمي هو 2.5 نقطة"
    if re.search(r"فصل.*(أكاديمي|اكاديمي)|[اأ]دنى.*فصل|تجنب.*فصل", q):
        for r in results:
            if "1.5" in r["text"] and ("يُفصل" in r["text"] or "يفصل" in r["text"]):
                return "يُفصل الطالب من البرنامج إذا انخفض معدله التراكمي عن 1.5 نقطة"
    if re.search(r"[أا]ين|موقع", q) and re.search(r"جامعة|MEU|الشرق", q):
        for r in results:
            if "عمان" in r["text"] and ("تأسست" in r["text"] or "تقع" in r["text"] or "موقع" in r["text"]):
                return r["text"].replace("في جامعة الشرق الأوسط: ", "")
    if re.search(r"[آا]خر يوم.*سحب|متى.*سحب.*بدون|بدون.*خسارة|دون.*خسارة|دون.*غرامة", q):
        for r in results:
            t = r["text"]
            if ("دون غرامة" in t or "بدون خسارة" in t) and re.search(r"\d{4}", t):
                m = re.search(r"—\s*([\w\s\d]+\d{4})", t)
                if m:
                    return m.group(1).strip()
    if re.search(r"قاعدة.*سحب|سحب.*[وا]إضافة|سحب.*اضافة", q):
        for r in results:
            if "بدون خسارة" in r["text"] and "الأسبوع" in r["text"]:
                return r["text"].replace("في جامعة الشرق الأوسط: ", "")
    if re.search(r"شروط.*نقل|شروط.*انتقال|نقل.*جامعة.*[أا]خرى|انتقال.*جامعة", q):
        for r in results:
            t = r["text"]
            if "50%" in t and ("ساعات" in t or "معادل" in t) and "انتقال" in t:
                return r["text"].replace("في جامعة الشرق الأوسط: ", "")
    if re.search(r"بتفتح|تفتح|يفتح|unlock|بعد ما خلصت|بعد ما أنهيت", q):
        target_codes = new_completed if new_completed else _COURSE_CODE_RE.findall(q)
        if target_codes:
            unlocked = []
            for r in results:
                t = r["text"]
                for code in target_codes:
                    if f"يجب إنهاء {code}" in t or f"إنهاء {code}" in t:
                        m = re.search(r"لدراسة مساق\s+([^—\(\n]+)", t)
                        if m:
                            unlocked.append(m.group(1).strip())
            if unlocked:
                unique = list(dict.fromkeys(unlocked))
                return f"إنهاء هذه المادة يفتح لك دراسة: {', '.join(unique)}"
            else:
                return "هذه المادة ليست متطلباً سابقاً لأي مادة أخرى في البيانات المتوفرة"
    if re.search(r"بتعطي|بعطي|يعطي|تعطي|منزلة|مساقات.*دكتور|مواد.*دكتور|دكتور.*مواد|دكتور.*مساق|شو.*بتدرس|شو.*بدرس|ماذا.*يدرس", q):
        courses = []
        seen = set()
        for r in results:
            t = r["text"]
            m = re.search(r"مساق\s+([^(—\n]+?)\s*[\(—]", t)
            if m:
                name = m.group(1).strip()
                if name not in seen:
                    seen.add(name)
                    courses.append(name)
        if courses:
            return "المواد التي تدرّسها: " + " | ".join(courses)
    if re.search(r"رسم الساعة|رسوم الساعة|كم الساعة|سعر الساعة", q) and re.search(r"معدل|توجيهي|ثانوية", q):
        gpa_m = re.search(r"(\d{2,3}(?:\.\d+)?)", q)
        if gpa_m:
            gpa = float(gpa_m.group(1))
            for r in results:
                t = r["text"]
                if "ويصبح رسم الساعة" not in t:
                    continue
                range_m = re.search(r"المعدل\s+([\d.]+)%\s*[-–]\s*([\d.]+)%", t)
                above_m = re.search(r"المعدل\s+([\d.]+)%\s+فما فوق", t)
                below_m = re.search(r"المعدل\s+أقل من\s+([\d.]+)%", t)
                in_range = False
                if range_m:
                    lo, hi = float(range_m.group(1)), float(range_m.group(2))
                    in_range = lo <= gpa <= hi
                elif above_m:
                    in_range = gpa >= float(above_m.group(1))
                elif below_m:
                    in_range = gpa < float(below_m.group(1))
                if in_range:
                    price_m = re.search(r"ويصبح رسم الساعة\s+([\d.]+)\s+دينار", t)
                    disc_m  = re.search(r"المنحة \(الخصم\)\s+(\d+)%", t)
                    if price_m:
                        price = price_m.group(1)
                        disc  = f" (خصم {disc_m.group(1)}%)" if disc_m else ""
                        return f"رسم الساعة بعد الخصم{disc}: {price} دينار أردني"

    return None
PLANNING_RE = re.compile(
    r"انزل|أنزل|اسجل|أسجل|الفصل الجاي|الفصل القادم|ماذا أسجل|ماذا انزل|"
    r"شو انزل|شو أنزل|ما المواد|المواد المتاحة|توصيني|توصني|خطتي|المتطلبات",
    re.IGNORECASE
)

COMPLETION_RE = re.compile(
    r"خلص|أنهى|أنهيت|خلصت|أتممت|اجتزت|نجحت|أكملت|درست|انتهيت|"
    r"خلصنا|أنهينا|عندي|عندنا|معي",
    re.IGNORECASE
)

_COURSE_CODE_RE = re.compile(r"\b[A-Z][0-9]{7}\b")

def find_new_completed_codes(query: str, completed: list[str] | None) -> list[str]:
    
    completed_set = set(completed or [])
    found: set[str] = set()
    found.update(_COURSE_CODE_RE.findall(query))
    if retriever and retriever.name_code_map:
        q_lower = query.lower()
        sorted_names = sorted(retriever.name_code_map.items(), key=lambda x: -len(x[0]))
        covered: list[tuple[int, int]] = []
        for name, code in sorted_names:
            if len(name) < 5:
                continue
            idx = q_lower.find(name)
            if idx < 0:
                continue
            span = (idx, idx + len(name))
            if any(s[0] <= span[0] and span[1] <= s[1] for s in covered):
                continue
            covered.append(span)
            found.add(code)
    return sorted(c for c in found if c not in completed_set)

MAJOR_NAMES = {
    "CS":    "علم الحاسوب",
    "SE":    "هندسة البرمجيات",
    "AI":    "علم البيانات والذكاء الاصطناعي",
    "CYBER": "الأمن السيبراني",
}

def build_student_profile(completed: list[str], failed: list[str], major: str | None) -> str:
    
    lines = ["--- معلومات الطالب ---"]
    if major:
        lines.append(f"التخصص: {MAJOR_NAMES.get(major, major)}")
    if completed:
        lines.append(f"المواد المُنجزة ({len(completed)}): {', '.join(completed)}")
    if failed:
        lines.append(f"المواد التي رسب بها ({len(failed)}): {', '.join(failed)}")
    lines.append("---")
    return "\n".join(lines)

async def stream_response(messages, completed_courses=None, failed_courses=None, user_major=None):
    trimmed = trim_history(messages)
    query   = trimmed[-1]["content"].strip()

    print(f"\n==== QUERY ====\n{query}")

    if GREETING.search(query):
        async for c in _yield("كيف أقدر أساعدك؟"):
            yield c
        return

    if retriever is None:
        async for c in _yield("النظام غير جاهز"):
            yield c
        return
    is_completion = bool(COMPLETION_RE.search(query))
    new_completed: list[str] = []
    if is_completion:
        new_completed = find_new_completed_codes(query, completed_courses)
        if new_completed:
            print(f"[COMPLETION] New codes to mark: {new_completed}")
    retrieve_query = query
    if PLANNING_RE.search(query) and completed_courses:
        retrieve_query = query + " متطلب سابق خطة دراسية مساق"
    if re.search(r"بتفتح|تفتح|تفتحلي|يفتح|unlock|بعد ما خلصت|بعد ما أنهيت", query):
        unlock_codes = new_completed or _COURSE_CODE_RE.findall(query)
        if unlock_codes:
            retrieve_query = " ".join(f"يجب إنهاء {c}" for c in unlock_codes)
        else:
            retrieve_query = query + " يجب إنهاء متطلب سابق لدراسة"

    results = retriever.retrieve(retrieve_query, top_k=8)

    print("==== CHUNKS ====")
    for r in results:
        print(f"[{r['score']:.3f}] {r['text'][:80]}")

    context = build_context(results)

    if not context:
        async for c in _yield("غير موجود في الجامعة حسب المعلومات المتوفرة"):
            yield c
        return
    if not PLANNING_RE.search(query) and not new_completed:
        extracted = try_extract(query, results)
        if extracted:
            print(f"[EXTRACT] {extracted}")
            async for c in _yield(extracted):
                yield c
            return
    HAS_QUESTION = re.search(r"هل|؟|\?|بتفتح|يفتح|شو بعد|ماذا بعد|ايش بعد|توصيني|شو انزل", query)
    if new_completed and not PLANNING_RE.search(query) and not HAS_QUESTION:
        already = [c for c in _COURSE_CODE_RE.findall(query) if c in set(completed_courses or [])]
        msg = f"تم تحديد {len(new_completed)} مادة كمُنجزة: {', '.join(new_completed)} ✓"
        if already:
            msg += f"\n(المواد التالية كانت محددة مسبقاً: {', '.join(already)})"
        async for c in _yield(msg):
            yield c
        yield (json.dumps({"mark_completed": new_completed}) + "\n").encode()
        return
    student_profile = ""
    has_courses = bool(completed_courses or failed_courses)
    if has_courses and PLANNING_RE.search(query):
        student_profile = build_student_profile(
            completed_courses or [], failed_courses or [], user_major
        ) + "\n\n"
        print(f"[PROFILE] {student_profile.strip()}")

    new_user = {
        "role": "user",
        "content": f"{student_profile}المعلومات:\n{context}\n\nالسؤال:\n{query}\n\nأجب باللغة العربية فقط."
    }
    system = SYSTEM_PROMPT
    if student_profile:
        system = SYSTEM_PROMPT + PLANNING_SYSTEM_ADDENDUM

    chat = [{"role": "system", "content": system}] + trimmed[:-1] + [new_user]

    text   = tokenizer.apply_chat_template(chat, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer([text], return_tensors="pt").to(model.device)

    streamer = TextIteratorStreamer(tokenizer, skip_prompt=True, skip_special_tokens=True)

    thread = threading.Thread(
        target=model.generate,
        kwargs={
            **inputs,
            "streamer":       streamer,
            "max_new_tokens": 600,
            "temperature":    0.0,
            "do_sample":      False,
        }
    )
    thread.start()

    accumulated = []
    hit_cjk     = False

    for token in streamer:
        if CJK.search(token):
            hit_cjk = True
            break
        accumulated.append(token)
        yield (json.dumps({"message": {"content": token}}) + "\n").encode()
        await asyncio.sleep(0)

    thread.join()
    if hit_cjk and len("".join(accumulated).strip()) < 15:
        fallback = results[0]["text"].replace("في جامعة الشرق الأوسط: ", "")
        async for c in _yield(fallback):
            yield c
    if new_completed:
        yield (json.dumps({"mark_completed": new_completed}) + "\n").encode()
@app.post("/api/chat")
async def chat(req: ChatRequest):
    return StreamingResponse(
        stream_response(
            req.messages,
            completed_courses=req.completed_courses,
            failed_courses=req.failed_courses,
            user_major=req.user_major,
        ),
        media_type="text/plain",
    )

@app.get("/health")
async def health():
    return {"model": model is not None, "rag": retriever is not None}
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
