from fastapi import APIRouter
from database import get_db
from models import QueryLogCreate

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

@router.post("/log")
def log_query(data: QueryLogCreate):
    with get_db() as conn:
        conn.execute(
            ,
            (data.user_id, data.conversation_id, data.query,
             data.response_preview, data.category,
             int(data.resolved), data.response_time_ms)
        )
    return {"success": True}

@router.get("/summary")
def get_summary():
    with get_db() as conn:
        total_queries = conn.execute("SELECT COUNT(*) FROM query_logs").fetchone()[0]
        total_users   = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        total_faqs    = conn.execute("SELECT COUNT(*) FROM faqs WHERE is_active = 1").fetchone()[0]
        resolved      = conn.execute(
            "SELECT COUNT(*) FROM query_logs WHERE resolved = 1"
        ).fetchone()[0]

        resolution_rate = round((resolved / total_queries * 100), 1) if total_queries else 0.0

        weekly = conn.execute().fetchall()

        top_categories = conn.execute().fetchall()

        top_queries = conn.execute().fetchall()

        avg_response = conn.execute(
            "SELECT AVG(response_time_ms) FROM query_logs WHERE response_time_ms IS NOT NULL"
        ).fetchone()[0]

        return {
            "total_queries": total_queries,
            "total_users": total_users,
            "total_faqs": total_faqs,
            "resolution_rate": resolution_rate,
            "avg_response_ms": round(avg_response or 0),
            "weekly_queries": [dict(r) for r in weekly],
            "top_categories": [dict(r) for r in top_categories],
            "top_queries": [dict(r) for r in top_queries],
        }

@router.get("/recent")
def get_recent_queries(limit: int = 20):
    with get_db() as conn:
        rows = conn.execute(
            ,
            (limit,)
        ).fetchall()
        return [dict(r) for r in rows]
