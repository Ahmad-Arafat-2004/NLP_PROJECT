from fastapi import APIRouter, HTTPException
from database import get_db
from models import FAQCreate, FAQUpdate, FAQOut

router = APIRouter(prefix="/api/faqs", tags=["faqs"])

def row_to_faq(row) -> FAQOut:
    d = dict(row)
    d["is_active"] = bool(d["is_active"])
    return FAQOut(**d)

@router.get("/", response_model=list[FAQOut])
def list_faqs(active_only: bool = False):
    with get_db() as conn:
        query = "SELECT * FROM faqs"
        if active_only:
            query += " WHERE is_active = 1"
        query += " ORDER BY created_at DESC"
        rows = conn.execute(query).fetchall()
        return [row_to_faq(r) for r in rows]

@router.post("/", response_model=FAQOut)
def create_faq(faq: FAQCreate):
    with get_db() as conn:
        created_by = None
        if faq.created_by:
            exists = conn.execute("SELECT id FROM users WHERE id = ?", (faq.created_by,)).fetchone()
            if exists:
                created_by = faq.created_by

        cursor = conn.execute(
            ,
            (faq.question_ar, faq.question_en, faq.answer_ar, faq.answer_en,
             faq.category, int(faq.is_active), created_by)
        )
        row = conn.execute("SELECT * FROM faqs WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return row_to_faq(row)

@router.put("/{faq_id}", response_model=FAQOut)
def update_faq(faq_id: int, data: FAQUpdate):
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM faqs WHERE id = ?", (faq_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="السؤال غير موجود")

        fields = {k: v for k, v in data.model_dump().items() if v is not None}
        if "is_active" in fields:
            fields["is_active"] = int(fields["is_active"])

        if fields:
            fields["updated_at"] = "CURRENT_TIMESTAMP"
            set_clause = ", ".join(
                f"{k} = CURRENT_TIMESTAMP" if v == "CURRENT_TIMESTAMP" else f"{k} = ?"
                for k, v in fields.items()
            )
            values = [v for v in fields.values() if v != "CURRENT_TIMESTAMP"]
            conn.execute(f"UPDATE faqs SET {set_clause} WHERE id = ?", (*values, faq_id))

        row = conn.execute("SELECT * FROM faqs WHERE id = ?", (faq_id,)).fetchone()
        return row_to_faq(row)

@router.delete("/{faq_id}")
def delete_faq(faq_id: int):
    with get_db() as conn:
        existing = conn.execute("SELECT id FROM faqs WHERE id = ?", (faq_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="السؤال غير موجود")
        conn.execute("DELETE FROM faqs WHERE id = ?", (faq_id,))
        return {"success": True, "id": faq_id}
