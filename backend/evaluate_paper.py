import sys, time, json, re
sys.stdout.reconfigure(encoding="utf-8")

from rag_retriever import RAGRetriever, _expand_query, _tokenize_arabic
import numpy as np
import faiss
TEST_SET = [
    ("كم رسوم الساعة المعتمدة لتخصص علم الحاسوب؟",           "دينار"),
    ("كم رسوم الساعة المعتمدة لتخصص هندسة البرمجيات؟",        "دينار"),
    ("كم رسوم الساعة المعتمدة لتخصص الأمن السيبراني؟",        "دينار"),
    ("كم رسوم التدريب الميداني؟",                              "تدريب"),
    ("كم رسوم الساعة لتخصص اللغة الإنجليزية؟",                "دينار"),
    ("كم رسم الساعة المعتمدة؟",                                "دينار"),
    ("ما هو الحد الأدنى للقبول في الجامعة؟",                   "الحد الأدنى"),
    ("ما هي خطوات التسجيل في الجامعة؟",                        "تسجيل"),
    ("ما هي الوثائق المطلوبة للتسجيل؟",                        "وثائق"),
    ("كيف أسجل في جامعة الشرق الأوسط؟",                       "تسجيل"),
    ("ما هي إجراءات القبول؟",                                  "قبول"),
    ("ما هو الحد الأدنى لعلامة النجاح في المساق؟",             "50"),
    ("ما هو معدل الإنذار الأكاديمي؟",                          "2.5"),
    ("متى يُفصل الطالب أكاديمياً؟",                            "1.5"),
    ("كيف يُحسب المعدل التراكمي؟",                             "المعدل التراكمي"),
    ("ما هو الإنذار الأكاديمي؟",                               "إنذار"),
    ("كيف أتجنب الفصل الأكاديمي؟",                            "1.5"),
    ("كم نقطة علامة A؟",                                       "4"),
    ("كم نقطة علامة B؟",                                       "3"),
    ("ما هو تقدير المعدل 3.7؟",                                "ممتاز"),
    ("ما هو تقدير المعدل 2.8؟",                                "جيد"),
    ("ما هو تقدير المعدل 1.8؟",                                "مقبول"),
    ("ما هي شروط الحصول على المنحة؟",                          "خصم"),
    ("كيف أحافظ على منحتي الدراسية؟",                         "الاحتفاظ"),
    ("ما نسبة الخصم للمعدل 90؟",                               "خصم"),
    ("كم نسبة منحة طالب معدله 95؟",                           "خصم"),
    ("متى تبدأ الدراسة في الفصل الأول؟",                       "بدء"),
    ("ما هو آخر يوم للانسحاب دون خسارة؟",                      "الأسبوع"),
    ("متى تنتهي فترة الامتحانات النهائية؟",                    "يناير"),
    ("متى تبدأ الامتحانات النهائية للمساقات العملية؟",         "يناير"),
    ("متى آخر موعد للانسحاب من مادة؟",                        "انسحاب"),
    ("أين تقع جامعة الشرق الأوسط؟",                           "عمان"),
    ("في أي مدينة تقع MEU؟",                                   "عمان"),
    ("متى تأسست جامعة الشرق الأوسط؟",                        "2005"),
    ("كم ساعة معتمدة لتخصص علم الحاسوب؟",                     "132"),
    ("كم ساعة معتمدة لتخصص هندسة البرمجيات؟",                 "132"),
    ("كم ساعة تخصص الذكاء الاصطناعي؟",                        "ساعة"),
    ("كم ساعة تخصص الأمن السيبراني؟",                         "ساعة"),
    ("كم ساعة للتخرج في تخصص CS؟",                            "132"),
    ("ما هي شروط نقل الطالب من جامعة أخرى؟",                  "50%"),
    ("كم نسبة الساعات المعادلة عند النقل؟",                   "50%"),
    ("ما هي قاعدة السحب والإضافة؟",                           "الأسبوع"),
    ("ما هو آخر يوم للسحب دون غرامة؟",                        "الأسبوع"),
    ("ما هو المتطلب السابق لمادة قواعد البيانات؟",             "يجب"),
    ("كم ساعة مادة البرمجة بلغة جافا؟",                       "ساعات"),
    ("ما هي مواد متطلبات الجامعة؟",                           "متطلبات"),
    ("ما هي مواد التخصص الإجبارية في CS؟",                    "إجبارية"),
    ("ما هي كليات جامعة الشرق الأوسط؟",                       "كلية"),
    ("ما هي تخصصات كلية تكنولوجيا المعلومات؟",                "تخصص"),
    ("كيف أحسب معدلي التراكمي؟",                              "المعدل التراكمي"),
    ("ما هي طريقة حساب GPA؟",                                 "GPA"),
    ("كم رسوم تغيير التخصص؟",                                 "دينار"),
    ("ما هي رسوم إصدار الوثائق الرسمية؟",                     "دينار"),
    ("كم رسوم تأجيل الدراسة؟",                                "دينار"),
    ("كم رسوم تسجيل مادة إضافية؟",                            "دينار"),
    ("ما هو الحد الأقصى لساعات التسجيل في فصل؟",              "ساعة"),
    ("ما هو الحد الأدنى لساعات التسجيل في فصل؟",              "ساعة"),
    ("كم مرة يمكن تكرار المادة الراسب فيها؟",                 "مرة"),
    ("ما هي شروط الحصول على درجة الامتياز؟",                  "ممتاز"),
    ("كم نقطة علامة C؟",                                      "2"),
    ("كم نقطة علامة D؟",                                      "1"),
    ("ما هو تقدير المعدل 2.5؟",                               "جيد"),
    ("ما هو تقدير المعدل 1.5؟",                               "مقبول"),
    ("ما هي شروط التخرج؟",                                    "ساعة"),
    ("ما هو الحد الأدنى للمعدل للتخرج؟",                      "معدل"),
    ("متى يمكن تقديم طلب التخرج؟",                            "تخرج"),
    ("ما هي مواد السنة الأولى في CS؟",                        "مساق"),
    ("ما هي مواد متطلبات الجامعة الإجبارية؟",                 "متطلبات"),
    ("كم ساعة مادة مشروع التخرج؟",                            "ساعات"),
    ("ما هي مواد التخصص الاختيارية في SE؟",                   "اختيار"),
    ("ما هو مساق هياكل البيانات؟",                            "مساق"),
    ("ما هي منحة الطالب المتفوق؟",                            "خصم"),
    ("ما هو الحد الأدنى للمعدل للحصول على منحة؟",             "معدل"),
    ("هل يمكن الجمع بين منحتين؟",                             "منحة"),
    ("متى تبدأ الدراسة في الفصل الثاني؟",                     "بدء"),
    ("ما هي مدة الفصل الدراسي؟",                              "أسبوع"),
    ("متى يبدأ التسجيل للفصل القادم؟",                        "تسجيل"),
    ("كم عدد الفصول في السنة الدراسية؟",                      "فصل"),
    ("ما هي إجراءات الانسحاب من الجامعة؟",                    "انسحاب"),
    ("ما هي شروط الإعارة لجامعة أخرى؟",                       "إعارة"),
    ("كيف أنقل ساعاتي المعتمدة من جامعة أخرى؟",              "معادل"),
    ("ما هو رقم هاتف الجامعة؟",                               "هاتف"),
    ("ما هو البريد الإلكتروني للجامعة؟",                      "بريد"),
    ("أين يقع مكتب التسجيل؟",                                 "تسجيل"),
    ("كم ساعة تخصص هندسة البرمجيات SE؟",                      "132"),
    ("كم ساعة تخصص الأمن السيبراني CYBER؟",                   "ساعة"),
    ("كم ساعة الخطة الدراسية لتخصص AI؟",                      "ساعة"),
    ("ما هي شروط القبول للطلاب الوافدين؟",                    "قبول"),
    ("هل يُقبل الطالب بمعدل أقل من الحد الأدنى؟",             "الحد الأدنى"),
    ("ما هي اختبارات القبول المطلوبة؟",                       "اختبار"),
    ("ما هي ساعات عمل الجامعة؟",                              "ساعات"),
    ("كيف أحصل على شهادة التخرج؟",                           "تخرج"),
    ("ما هي إجراءات تأجيل الامتحان؟",                         "امتحان"),
    ("كم ساعة مادة التحليل والتصميم؟",                        "ساعات"),
    ("ما هو نظام الغياب في الجامعة؟",                         "غياب"),
    ("كم نسبة الخصم للمعدل 85؟",                              "خصم"),
    ("ما هي رسوم الفصل الصيفي؟",                              "دينار"),
    ("ما هي شروط التحويل الداخلي بين التخصصات؟",              "تحويل"),
    ("كم ساعة مادة الرياضيات المتقطعة؟",                      "ساعات"),
    ("ما هو الحد الأقصى للغياب قبل الحرمان؟",                 "غياب"),
]
def hits(chunks, expected):
    if expected is None:
        return len(chunks) == 0
    combined = " ".join(c["text"] for c in chunks)
    return expected.lower() in combined.lower()
print("Loading RAG retriever...")
rag = RAGRetriever()
print(f"Ready — {len(rag.chunks)} chunks\n")
print("=" * 60)
print("EXPERIMENT 1: Retrieval Method Comparison")
print("=" * 60)

results = {"bm25": [], "dense": [], "hybrid": []}
TOP_K = 5

for question, expected in TEST_SET:
    expanded = _expand_query(question)
    tokens = _tokenize_arabic(expanded)
    bm25_scores = rag.bm25.get_scores(tokens)
    bm25_top_idx = np.argsort(bm25_scores)[::-1][:TOP_K]
    bm25_chunks = []
    for idx in bm25_top_idx:
        if bm25_scores[idx] > 0.5:
            c = rag.chunks[idx].copy()
            c["score"] = float(bm25_scores[idx])
            bm25_chunks.append(c)
    vec = rag._embed("query: " + expanded)
    scores, indices = rag.index.search(vec, TOP_K)
    dense_chunks = []
    for score, idx in zip(scores[0], indices[0]):
        if idx != -1 and float(score) >= 0.72:
            c = rag.chunks[idx].copy()
            c["score"] = float(score)
            dense_chunks.append(c)
    hybrid_chunks = rag.retrieve(question, top_k=TOP_K)

    results["bm25"].append(hits(bm25_chunks, expected))
    results["dense"].append(hits(dense_chunks, expected))
    results["hybrid"].append(hits(hybrid_chunks, expected))

n = len(TEST_SET)
bm25_acc   = sum(results["bm25"])   / n * 100
dense_acc  = sum(results["dense"])  / n * 100
hybrid_acc = sum(results["hybrid"]) / n * 100

print(f"  BM25 Only        : {bm25_acc:.1f}%  ({sum(results['bm25'])}/{n})")
print(f"  Dense Only       : {dense_acc:.1f}%  ({sum(results['dense'])}/{n})")
print(f"  Hybrid RAG + RRF : {hybrid_acc:.1f}%  ({sum(results['hybrid'])}/{n})")
print()
print("=" * 60)
print("EXPERIMENT 2: Ablation — Query Expansion")
print("=" * 60)

with_exp, without_exp = [], []

for question, expected in TEST_SET:
    tokens_raw = _tokenize_arabic(question)
    bm25_raw = rag.bm25.get_scores(tokens_raw)
    bm25_top_raw = np.argsort(bm25_raw)[::-1][:TOP_K]

    vec_raw = rag._embed("query: " + question)
    scores_raw, indices_raw = rag.index.search(vec_raw, TOP_K * 4)

    sem_ranks_raw, bm25_ranks_raw = {}, {}
    for rank, (s, idx) in enumerate(zip(scores_raw[0], indices_raw[0])):
        if idx != -1:
            sem_ranks_raw[int(idx)] = (rank, float(s))
    for rank, idx in enumerate(bm25_top_raw):
        bm25_ranks_raw[int(idx)] = (rank, float(bm25_raw[idx]))

    k_rrf = 60
    all_ids = set(sem_ranks_raw) | set(bm25_ranks_raw)
    rrf_raw = {}
    for idx in all_ids:
        sr = sem_ranks_raw[idx][0] if idx in sem_ranks_raw else TOP_K * 4
        br = bm25_ranks_raw[idx][0] if idx in bm25_ranks_raw else TOP_K * 4
        rrf_raw[idx] = 1.0 / (k_rrf + sr) + 1.0 / (k_rrf + br)

    ranked_raw = sorted(rrf_raw.items(), key=lambda x: x[1], reverse=True)
    chunks_no_exp = []
    for idx, _ in ranked_raw[:TOP_K]:
        sem_score = sem_ranks_raw[idx][1] if idx in sem_ranks_raw else 0.0
        bm25_score = bm25_ranks_raw[idx][1] if idx in bm25_ranks_raw else 0.0
        if sem_score >= 0.72 or bm25_score >= 1.0:
            chunks_no_exp.append(rag.chunks[idx])
    chunks_with_exp = rag.retrieve(question, top_k=TOP_K)

    without_exp.append(hits(chunks_no_exp, expected))
    with_exp.append(hits(chunks_with_exp, expected))

no_exp_acc   = sum(without_exp) / n * 100
with_exp_acc = sum(with_exp)    / n * 100

print(f"  Without Query Expansion : {no_exp_acc:.1f}%  ({sum(without_exp)}/{n})")
print(f"  With Query Expansion    : {with_exp_acc:.1f}%  ({sum(with_exp)}/{n})")
print()
print("=" * 60)
print("EXPERIMENT 3: Response Latency")
print("=" * 60)

LATENCY_QUERIES = [
    "كم رسوم الساعة المعتمدة؟",
    "ما هو الحد الأدنى لعلامة النجاح؟",
    "أين تقع جامعة الشرق الأوسط؟",
    "كم ساعة تخصص علم الحاسوب؟",
    "ما معدل الإنذار الأكاديمي؟",
]

retrieval_times, extraction_times = [], []

for q in LATENCY_QUERIES:
    t0 = time.perf_counter()
    chunks = rag.retrieve(q, top_k=8)
    retrieval_times.append(time.perf_counter() - t0)
    from server import try_extract
    t1 = time.perf_counter()
    _ = try_extract(q, chunks)
    extraction_times.append(time.perf_counter() - t1)

avg_retrieval  = sum(retrieval_times)  / len(retrieval_times)
avg_extraction = sum(extraction_times) / len(extraction_times)

print(f"  Hybrid Retrieval avg    : {avg_retrieval:.3f} sec")
print(f"  Direct Extraction avg   : {avg_extraction:.4f} sec")
print(f"  Full LLM Generation     : (requires GPU — run server.py separately)")
print()
print("=" * 60)
print("SUMMARY — Use these numbers in the paper")
print("=" * 60)
print(f"  BM25 Only Accuracy       : {bm25_acc:.1f}%")
print(f"  Dense Only Accuracy      : {dense_acc:.1f}%")
print(f"  Hybrid RAG+RRF Accuracy  : {hybrid_acc:.1f}%")
print(f"  Without Query Expansion  : {no_exp_acc:.1f}%")
print(f"  With Query Expansion     : {with_exp_acc:.1f}%")
print(f"  Avg Retrieval Latency    : {avg_retrieval:.3f} sec")
print(f"  Avg Extraction Latency   : {avg_extraction:.4f} sec")
print(f"  Test Set Size            : {n} queries")
