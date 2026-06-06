import uuid
from fastapi import APIRouter, HTTPException
from database import get_db
from models import ConversationCreate, ConversationOut, MessageCreate, MessageOut

router = APIRouter(prefix="/api/conversations", tags=["chat_history"])

@router.get("/{user_id}", response_model=list[ConversationOut])
def get_user_conversations(user_id: str):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC",
            (user_id,)
        ).fetchall()
        return [ConversationOut(**dict(r)) for r in rows]

@router.post("/", response_model=ConversationOut)
def create_conversation(data: ConversationCreate):
    conv_id = str(uuid.uuid4())
    with get_db() as conn:
        conn.execute(
            "INSERT INTO conversations (id, user_id, title) VALUES (?, ?, ?)",
            (conv_id, data.user_id, data.title)
        )
        row = conn.execute("SELECT * FROM conversations WHERE id = ?", (conv_id,)).fetchone()
        return ConversationOut(**dict(row))

@router.get("/{conv_id}/messages", response_model=list[MessageOut])
def get_messages(conv_id: str):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
            (conv_id,)
        ).fetchall()
        return [MessageOut(**dict(r)) for r in rows]

@router.post("/messages", response_model=MessageOut)
def add_message(data: MessageCreate):
    msg_id = str(uuid.uuid4())
    with get_db() as conn:
        conv = conn.execute(
            "SELECT id FROM conversations WHERE id = ?", (data.conversation_id,)
        ).fetchone()
        if not conv:
            raise HTTPException(status_code=404, detail="المحادثة غير موجودة")

        conn.execute(
            "INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)",
            (msg_id, data.conversation_id, data.role, data.content)
        )
        conn.execute(
            "UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            (data.conversation_id,)
        )
        row = conn.execute("SELECT * FROM messages WHERE id = ?", (msg_id,)).fetchone()
        return MessageOut(**dict(row))

@router.delete("/{conv_id}")
def delete_conversation(conv_id: str):
    with get_db() as conn:
        existing = conn.execute("SELECT id FROM conversations WHERE id = ?", (conv_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="المحادثة غير موجودة")
        conn.execute("DELETE FROM conversations WHERE id = ?", (conv_id,))
        return {"success": True, "id": conv_id}
