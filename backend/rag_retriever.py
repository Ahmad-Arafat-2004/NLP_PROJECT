import json
import re
from pathlib import Path

import faiss
import numpy as np
import torch
import torch.nn.functional as F
from rank_bm25 import BM25Okapi
from transformers import AutoTokenizer, AutoModel

RAG_DIR        = Path(__file__).parent / "rag"
MODEL_ID       = str(Path(__file__).parent.parent / "models" / "multilingual-e5-base")
MIN_SCORE      = 0.72
MAX_CONTEXT_CH = 1400
EXPAND = {
    "منح":          "منحة دراسية خصم تخفيض",
    "منحة":         "منحة دراسية خصم تخفيض",
    "توجيهي":       "معدل خصم منحة دراسية رسم الساعة",
    "ثانوية":       "معدل خصم منحة دراسية رسم الساعة",
    "نبذة":         "تأسست عمان الأردن 2005 جامعة الشرق الأوسط كليات برامج",
    "عن الجامعة":   "تأسست عمان الأردن 2005 جامعة الشرق الأوسط",
    "تعريف":        "تأسست عمان الأردن 2005 جامعة الشرق الأوسط",
    "معلومات الجامعة": "تأسست عمان الأردن 2005 جامعة الشرق الأوسط كليات",
    "قبول":         "قبول التسجيل الحد الأدنى معدل",
    "اقل معدل":     "الحد الأدنى للقبول معدل",
    "أقل معدل":     "الحد الأدنى للقبول معدل",
    "كيف اسجل":     "التسجيل إجراءات فصل دراسي",
    "كيف أسجل":     "التسجيل إجراءات فصل دراسي",
    "وثائق":        "وثائق مستندات مطلوبة تسجيل",
    "مستندات":      "وثائق مستندات مطلوبة تسجيل",
    "نقل":          "نقل طالب شروط جامعة أخرى",
    "انسحاب":       "الانسحاب آخر موعد تاريخ",
    "GPA":          "المعدل التراكمي حساب نقطة",
    "معدل تراكمي":  "GPA المعدل التراكمي حساب نقاط",
    "هاتف":         "رقم الهاتف التواصل جامعة",
    "ذكاء اصطناعي": "AI تخصص الذكاء الاصطناعي مساقات علم البيانات",
    "رسوم التدريب":  "رسم تدريب ميداني دينار أردني مرة واحدة",
    "رسم التدريب":   "رسم تدريب ميداني دينار أردني مرة واحدة",
    "الاعمال":      "الأعمال كلية الأعمال تخصصات",
    "الاداب":       "الآداب كلية الآداب والعلوم التربوية",
    "الاعلام":      "الإعلام كلية الإعلام",
    "الامن":        "الأمن السيبراني",
    "بداية الفصل":  "بدء التدريس الفصل الدراسي",
    "بداية الدراسة": "بدء التدريس الفصل الدراسي",
    "علامة A":      "علامة أ تعادل نقطة",
    "علامة B":      "علامة ب تعادل نقطة",
    "علامة C":      "علامة ج تعادل نقطة",
    "علامة D":      "علامة د تعادل 1.0 نقطة راسب",
    "grade A":      "علامة أ تعادل 4.0 نقطة",
    "CS":           "علم الحاسوب تكنولوجيا المعلومات ساعات الخطة",
    "تخصص CS":      "تخصص علم الحاسوب كلية تكنولوجيا المعلومات عدد ساعات الخطة 132",
    "خطة CS":       "تخصص علم الحاسوب عدد ساعات الخطة 132",
    "SE":           "هندسة البرمجيات تكنولوجيا المعلومات",
    "IT":           "تكنولوجيا المعلومات كلية",
    "الانذار":          "الإنذار الأكاديمي معدل 2.5 أقل تراكمي يُنذر",
    "انذار":            "الإنذار الأكاديمي معدل 2.5 أقل تراكمي",
    "الفصل الاكاديمي":  "يُفصل معدل 1.5 أقل تراكمي الإنذارات",
    "تجنب الفصل":       "يُفصل معدل 1.5 تراكمي الإنذارات",
    "اين تقع":          "تأسست عمان الأردن موقع جامعة الشرق الأوسط",
    "أين تقع":          "تأسست عمان الأردن موقع",
    "موقع الجامعة":     "عمان الأردن تأسست 2005",
    "قاعدة السحب":      "السحب والإضافة الأسبوع الأول بدون خسارة دون غرامة",
    "بدون خسارة":       "السحب الإضافة الأسبوع الأول دون غرامة مالية أكتوبر",
    "دون خسارة":        "السحب الإضافة الأسبوع الأول دون غرامة مالية",
    "شروط النقل":       "انتقال 50% ساعات خطة معادلة شروط",
    "نقل الطالب":       "انتقال جامعة أخرى 50% ساعات خطة شروط",
    "تقدير المعدل":     "المعدل يعادل تقدير ممتاز جيد جداً",
    "معدل الاحتفاظ":    "للاحتفاظ بالمنحة خصم معدل",
}

def _tokenize_arabic(text: str) -> list[str]:
    
    return re.findall(r'[؀-ۿ\w]+', text.lower())

def _expand_query(query: str) -> str:
    expanded = query
    for term, expansion in EXPAND.items():
        if term in query:
            expanded = expanded + " " + expansion
    return expanded

class RAGRetriever:
    def __init__(self):
        print("[RAG] Loading embedding model (CPU, local cache)…")
        self.tok   = AutoTokenizer.from_pretrained(MODEL_ID, local_files_only=True)
        self.model = AutoModel.from_pretrained(MODEL_ID, local_files_only=True)
        self.model.eval()

        index_path  = RAG_DIR / "faiss.index"
        chunks_path = RAG_DIR / "chunks.json"

        if not index_path.exists() or not chunks_path.exists():
            raise FileNotFoundError(
                "RAG index not found — run: python backend/rag_builder.py"
            )

        self.index  = faiss.read_index(str(index_path))
        self.chunks = json.loads(chunks_path.read_text(encoding="utf-8"))
        corpus = [_tokenize_arabic(c["text"]) for c in self.chunks]
        self.bm25 = BM25Okapi(corpus)
        self.name_code_map: dict[str, str] = {}
        for c in self.chunks:
            t = c["text"]
            code_m = re.search(r"رقم المساق\s+([A-Z][0-9]{7})", t)
            if not code_m:
                continue
            code = code_m.group(1)
            ar_m = re.search(r"مساق\s+([^(]+?)\s*\(", t)
            if ar_m:
                self.name_code_map[ar_m.group(1).strip().lower()] = code
            for en_m in re.finditer(r"\(([A-Z][^()]{3,}(?:\([^()]*\))?[^()]*)\)", t):
                en_name = en_m.group(1).strip()
                en_base = re.sub(r"\s*\(\d+\)\s*$", "", en_name).strip()
                self.name_code_map[en_name.lower()] = code
                if en_base != en_name:
                    self.name_code_map[en_base.lower()] = code
                for variant in [en_name, en_base]:
                    v = variant.lower()
                    if v.endswith("s") and len(v) > 4:
                        self.name_code_map[v[:-1]] = code

        print(f"[RAG] Ready — {self.index.ntotal} vectors, {len(self.chunks)} chunks (BM25+Semantic), {len(self.name_code_map)} named courses)")

    def _embed(self, text: str) -> np.ndarray:
        enc = self.tok(
            text, max_length=512, padding=True,
            truncation=True, return_tensors="pt"
        )
        with torch.no_grad():
            out = self.model(**enc)
        mask = enc["attention_mask"].unsqueeze(-1).float()
        emb  = (out.last_hidden_state * mask).sum(1) / mask.sum(1)
        emb  = F.normalize(emb, p=2, dim=1)
        return emb.cpu().numpy().astype(np.float32)

    def retrieve(self, query: str, top_k: int = 8) -> list[dict]:
        
        expanded = _expand_query(query)
        vec = self._embed("query: " + expanded)
        sem_k = min(top_k * 4, self.index.ntotal)
        scores, indices = self.index.search(vec, sem_k)

        sem_ranks = {}
        for rank, (score, idx) in enumerate(zip(scores[0], indices[0])):
            if idx != -1:
                sem_ranks[int(idx)] = (rank, float(score))
        tokens = _tokenize_arabic(expanded)
        bm25_scores = self.bm25.get_scores(tokens)
        bm25_top = np.argsort(bm25_scores)[::-1][:sem_k]
        BM25_MIN = 2.0
        bm25_ranks = {}
        for rank, idx in enumerate(bm25_top):
            if float(bm25_scores[idx]) >= BM25_MIN:
                bm25_ranks[int(idx)] = (rank, float(bm25_scores[idx]))
        top_sem_score = scores[0][0] if len(scores[0]) > 0 else 0.0
        sem_weight  = 3.0 if top_sem_score >= 0.82 else 2.0
        bm25_weight = 0.3 if top_sem_score >= 0.82 else 1.5

        k_rrf = 60
        all_ids = set(sem_ranks) | set(bm25_ranks)
        rrf_scores = {}
        for idx in all_ids:
            sem_r  = sem_ranks[idx][0]  if idx in sem_ranks  else sem_k
            bm25_r = bm25_ranks[idx][0] if idx in bm25_ranks else sem_k
            rrf_scores[idx] = sem_weight / (k_rrf + sem_r) + bm25_weight / (k_rrf + bm25_r)
        ranked = sorted(rrf_scores.items(), key=lambda x: x[1], reverse=True)

        results = []
        for idx, rrf in ranked[:top_k]:
            sem_score = sem_ranks[idx][1] if idx in sem_ranks else 0.0
            bm25_score = bm25_ranks[idx][1] if idx in bm25_ranks else 0.0
            if sem_score < MIN_SCORE and bm25_score < 1.0:
                continue
            chunk = self.chunks[idx].copy()
            chunk["score"] = round(sem_score, 4)
            chunk["rrf"]   = round(rrf, 6)
            results.append(chunk)

        return results

    def build_context(self, query: str, top_k: int = 8) -> str:
        results = self.retrieve(query, top_k=top_k)
        if not results:
            return ""

        lines, total = [], 0
        for r in results:
            line = f"- {r['text']}"
            if total + len(line) > MAX_CONTEXT_CH:
                break
            lines.append(line)
            total += len(line)

        return "\n".join(lines)
