import hashlib
from database import init_db, get_db

def hash_password(p: str) -> str:
    return hashlib.sha256(p.encode()).hexdigest()

ADMIN_IDS   = ["202220358", "202220300", "202120250"]
ADMIN_PASS  = "P@ssw0rd"

SAMPLE_FAQS = [
    {
        "question_ar": "ما هي ساعات الدوام في جامعة الشرق الأوسط؟",
        "question_en": "What are MEU working hours?",
        "answer_ar": "تعمل الجامعة من الأحد إلى الخميس من الساعة 8 صباحاً حتى 4 مساءً.",
        "answer_en": "The university operates Sunday through Thursday from 8 AM to 4 PM.",
        "category": "عام",
    },
    {
        "question_ar": "كيف يمكنني التسجيل في المساقات؟",
        "question_en": "How can I register for courses?",
        "answer_ar": "يتم التسجيل عبر بوابة الطالب الإلكترونية في الفترة المحددة من قِبل دائرة القبول والتسجيل.",
        "answer_en": "Registration is done through the student portal during the period set by the Admissions and Registration department.",
        "category": "التسجيل",
    },
    {
        "question_ar": "ما هو الحد الأدنى للمعدل للنجاح في المساق؟",
        "question_en": "What is the minimum GPA to pass a course?",
        "answer_ar": "يُعدّ الطالب ناجحاً في المساق إذا حصل على علامة لا تقل عن 50 من 100.",
        "answer_en": "A student passes a course if they score at least 50 out of 100.",
        "category": "الدراسة",
    },
    {
        "question_ar": "كيف يمكنني التواصل مع الإرشاد الأكاديمي؟",
        "question_en": "How can I contact academic advising?",
        "answer_ar": "يمكنك زيارة مكتب الإرشاد الأكاديمي في المبنى الرئيسي أو التواصل عبر البريد الإلكتروني الجامعي.",
        "answer_en": "You can visit the Academic Advising office in the main building or contact them via university email.",
        "category": "الإرشاد",
    },
    {
        "question_ar": "ما هي الساعات المعتمدة المطلوبة للتخرج في تخصص علم الحاسوب؟",
        "question_en": "How many credit hours are required to graduate in Computer Science?",
        "answer_ar": "يحتاج طالب علم الحاسوب إلى إكمال 132 ساعة معتمدة للتخرج.",
        "answer_en": "A Computer Science student needs to complete 132 credit hours to graduate.",
        "category": "المناهج",
    },
    {
        "question_ar": "هل يتوفر سكن جامعي للطلاب؟",
        "question_en": "Is there student housing available?",
        "answer_ar": "نعم، توفر الجامعة خدمات سكن مخصصة للطلاب الذكور والإناث بشكل منففصل.",
        "answer_en": "Yes, the university provides separate housing facilities for male and female students.",
        "category": "الخدمات",
    },
    {
        "question_ar": "كيف يمكنني الاطلاع على جدولي الدراسي؟",
        "question_en": "How can I view my class schedule?",
        "answer_ar": "يمكن الاطلاع على الجدول الدراسي عبر بوابة الطالب الإلكترونية تحت قسم الجدول الدراسي.",
        "answer_en": "You can view your class schedule through the student portal under the Class Schedule section.",
        "category": "التسجيل",
    },
    {
        "question_ar": "ما هي خطوات تقديم طلب الانسحاب من مساق؟",
        "question_en": "What are the steps to withdraw from a course?",
        "answer_ar": "يجب تقديم طلب الانسحاب عبر بوابة الطالب خلال فترة الانسحاب الرسمية مع الالتزام بالتواريخ المحددة لتجنب علامة الرسوب.",
        "answer_en": "You must submit a withdrawal request through the student portal during the official withdrawal period, adhering to set dates to avoid a failing grade.",
        "category": "التسجيل",
    },
]

NOTIFICATIONS = [
    {
        "user_id": None,
        "title_ar": "تمت إضافة سؤال شائع جديد",
        "title_en": "New FAQ Added",
        "body_ar": "تمت إضافة سؤال شائع جديد من قِبل الإدارة. يمكنك مراجعته في قسم الأسئلة الشائعة.",
        "body_en": "A new FAQ has been added by the admin. You can review it in the FAQ section.",
    },
    {
        "user_id": None,
        "title_ar": "صيانة النظام منتصف الليل",
        "title_en": "System Maintenance at Midnight",
        "body_ar": "سيتوقف النظام مؤقتاً للصيانة الدورية عند منتصف الليل. يُرجى حفظ عملك.",
        "body_en": "The system will be temporarily down for scheduled maintenance at midnight. Please save your work.",
    },
    {
        "user_id": None,
        "title_ar": "تمت الإجابة على استفسارك",
        "title_en": "Your Query Was Answered",
        "body_ar": "استفسارك الأخير في نظام الدردشة قد تمت الإجابة عليه. يمكنك مراجعة الرد في سجل المحادثات.",
        "body_en": "Your last query in the chat system has been answered. You can review the response in your conversation history.",
    },
]

def seed():
    init_db()
    with get_db() as conn:
        for admin_id in ADMIN_IDS:
            existing = conn.execute("SELECT id FROM users WHERE id = ?", (admin_id,)).fetchone()
            if not existing:
                conn.execute(
                    "INSERT INTO users (id, name, password, role) VALUES (?, ?, ?, ?)",
                    (admin_id, f"Admin {admin_id}", hash_password(ADMIN_PASS), "admin")
                )
                print(f"  [+] Admin user: {admin_id}")
        student_id = "202300001"
        existing = conn.execute("SELECT id FROM users WHERE id = ?", (student_id,)).fetchone()
        if not existing:
            conn.execute(
                "INSERT INTO users (id, name, password, role) VALUES (?, ?, ?, ?)",
                (student_id, f"Student {student_id}", hash_password("student123"), "student")
            )
            print(f"  [+] Sample student: {student_id}")
        existing_faqs = conn.execute("SELECT COUNT(*) FROM faqs").fetchone()[0]
        if existing_faqs == 0:
            for faq in SAMPLE_FAQS:
                conn.execute(
                    ,
                    (faq["question_ar"], faq["question_en"],
                     faq["answer_ar"], faq["answer_en"],
                     faq["category"], ADMIN_IDS[0])
                )
            print(f"  [+] {len(SAMPLE_FAQS)} FAQs inserted")
        existing_notifs = conn.execute("SELECT COUNT(*) FROM notifications").fetchone()[0]
        if existing_notifs == 0:
            for n in NOTIFICATIONS:
                conn.execute(
                    ,
                    (n["user_id"], n["title_ar"], n["title_en"], n["body_ar"], n["body_en"])
                )
            print(f"  [+] {len(NOTIFICATIONS)} notifications inserted")

    print("\n[OK] Database seeded successfully!")
    print(f"  Admin IDs : {', '.join(ADMIN_IDS)}")
    print(f"  Admin pass: {ADMIN_PASS}")
    print(f"  Student ID: {student_id} / pass: student123")

if __name__ == "__main__":
    seed()
