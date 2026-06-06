from fastapi import APIRouter, HTTPException
from database import get_db
from models import NotificationCreate, NotificationOut

router = APIRouter(prefix="/api/notifications", tags=["notifications"])

@router.get("/{user_id}", response_model=list[NotificationOut])
def get_notifications(user_id: str):
    with get_db() as conn:
        rows = conn.execute(
            ,
            (user_id, user_id)
        ).fetchall()
        return [NotificationOut(**dict(r)) for r in rows]

@router.post("/mark-read/{notification_id}/{user_id}")
def mark_read(notification_id: int, user_id: str):
    with get_db() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO notification_reads (notification_id, user_id) VALUES (?, ?)",
            (notification_id, user_id)
        )
    return {"success": True}

@router.post("/mark-all-read/{user_id}")
def mark_all_read(user_id: str):
    with get_db() as conn:
        notif_ids = conn.execute(
            "SELECT id FROM notifications WHERE user_id IS NULL OR user_id = ?",
            (user_id,)
        ).fetchall()
        for row in notif_ids:
            conn.execute(
                "INSERT OR IGNORE INTO notification_reads (notification_id, user_id) VALUES (?, ?)",
                (row["id"], user_id)
            )
    return {"success": True}

@router.post("/", response_model=dict)
def create_notification(data: NotificationCreate):
    with get_db() as conn:
        cursor = conn.execute(
            ,
            (data.user_id, data.title_ar, data.title_en, data.body_ar, data.body_en)
        )
    return {"success": True, "id": cursor.lastrowid}

@router.delete("/{notification_id}")
def delete_notification(notification_id: int):
    with get_db() as conn:
        conn.execute("DELETE FROM notifications WHERE id = ?", (notification_id,))
    return {"success": True}
