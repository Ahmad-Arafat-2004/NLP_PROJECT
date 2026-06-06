import random
from datetime import datetime, timedelta
from database import init_db, get_db

CATEGORIES = ["التسجيل", "الرسوم", "المناهج", "الإرشاد", "عام", "المنح"]

SAMPLE_QUERIES = [
    "كم رسوم الساعة المعتمدة؟",
    "ما هو الحد الأدنى للقبول؟",
    "كيف أسجل المساقات؟",
    "ما هي ساعات الدوام؟",
    "كم ساعة للتخرج في CS؟",
    "ما هو المتطلب السابق لمادة قواعد البيانات؟",
    "كيف أحسب المعدل التراكمي؟",
    "ما هي شروط الحصول على المنحة؟",
    "متى آخر يوم للانسحاب؟",
    "أين تقع الجامعة؟",
    "ما هو تقدير معدل 3.5؟",
    "كم ساعة تخصص هندسة البرمجيات؟",
    "ما هو الإنذار الأكاديمي؟",
    "كيف أنقل من جامعة أخرى؟",
    "ما رسوم تغيير التخصص؟",
]

USER_IDS = ["202220358", "202220300", "202120250", "202300001"]

def seed_analytics():
    init_db()
    with get_db() as conn:
        existing = conn.execute("SELECT COUNT(*) FROM query_logs").fetchone()[0]
        if existing > 0:
            print(f"[!] query_logs already has {existing} rows — skipping.")
            return

        now = datetime.now()
        count = 0

        for day_offset in range(13, -1, -1):
            date = now - timedelta(days=day_offset)
            daily_count = random.randint(4, 14)

            for _ in range(daily_count):
                query = random.choice(SAMPLE_QUERIES)
                category = random.choice(CATEGORIES)
                user_id = random.choice(USER_IDS)
                resolved = random.random() > 0.1
                response_time = random.randint(300, 2500)
                created_at = date.replace(
                    hour=random.randint(8, 20),
                    minute=random.randint(0, 59)
                ).strftime("%Y-%m-%d %H:%M:%S")

                conn.execute(
                    ,
                    (user_id, query, query[:50], category, resolved, response_time, created_at)
                )
                count += 1

        print(f"[OK] Inserted {count} sample query logs across 14 days.")

if __name__ == "__main__":
    seed_analytics()
