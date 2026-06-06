from fastapi import APIRouter, HTTPException
from database import get_db
from models import FailedCoursesUpdate, CompletedCoursesUpdate

router = APIRouter(prefix="/api/courses", tags=["courses"])

@router.get("/failed/{user_id}")
def get_failed_courses(user_id: str):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT course_code, saved_at FROM failed_courses WHERE user_id = ?",
            (user_id,)
        ).fetchall()
        return {"user_id": user_id, "codes": [r["course_code"] for r in rows]}

@router.put("/failed/{user_id}")
def save_failed_courses(user_id: str, data: FailedCoursesUpdate):
    with get_db() as conn:
        user = conn.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="المستخدم غير موجود")

        conn.execute("DELETE FROM failed_courses WHERE user_id = ?", (user_id,))
        for code in data.course_codes:
            conn.execute(
                "INSERT OR IGNORE INTO failed_courses (user_id, course_code) VALUES (?, ?)",
                (user_id, code)
            )
    return {"success": True, "user_id": user_id, "count": len(data.course_codes)}

@router.delete("/failed/{user_id}/{course_code}")
def remove_failed_course(user_id: str, course_code: str):
    with get_db() as conn:
        conn.execute(
            "DELETE FROM failed_courses WHERE user_id = ? AND course_code = ?",
            (user_id, course_code)
        )
    return {"success": True}

@router.get("/completed/{user_id}")
def get_completed_courses(user_id: str):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT course_code FROM completed_courses WHERE user_id = ?",
            (user_id,)
        ).fetchall()
        return {"user_id": user_id, "codes": [r["course_code"] for r in rows]}

@router.put("/completed/{user_id}")
def save_completed_courses(user_id: str, data: CompletedCoursesUpdate):
    with get_db() as conn:
        user = conn.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="المستخدم غير موجود")
        conn.execute("DELETE FROM completed_courses WHERE user_id = ?", (user_id,))
        for code in data.course_codes:
            conn.execute(
                "INSERT OR IGNORE INTO completed_courses (user_id, course_code) VALUES (?, ?)",
                (user_id, code)
            )
    return {"success": True, "user_id": user_id, "count": len(data.course_codes)}
