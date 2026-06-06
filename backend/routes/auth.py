import hashlib
from fastapi import APIRouter, HTTPException
from database import get_db
from models import LoginRequest, LoginResponse, RegisterRequest, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest):
    with get_db() as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE id = ?", (req.id,)
        ).fetchone()

        if not user:
            raise HTTPException(status_code=401, detail="الرقم الجامعي غير موجود")

        if user["password"] != hash_password(req.password):
            raise HTTPException(status_code=401, detail="كلمة المرور غير صحيحة")

        conn.execute(
            "UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?",
            (req.id,)
        )

        return LoginResponse(
            success=True,
            user=UserOut(id=user["id"], name=user["name"], role=user["role"])
        )

@router.post("/register", response_model=LoginResponse)
def register(req: RegisterRequest):
    if not req.id.strip() or not req.name.strip() or not req.password:
        raise HTTPException(status_code=400, detail="جميع الحقول مطلوبة")
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="كلمة المرور يجب أن تكون 6 أحرف على الأقل")
    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE id = ?", (req.id.strip(),)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="الرقم الجامعي مسجّل مسبقاً")
        conn.execute(
            "INSERT INTO users (id, name, password, role) VALUES (?, ?, ?, 'student')",
            (req.id.strip(), req.name.strip(), hash_password(req.password))
        )
        return LoginResponse(
            success=True,
            user=UserOut(id=req.id.strip(), name=req.name.strip(), role="student")
        )

@router.get("/user/{user_id}", response_model=UserOut)
def get_user(user_id: str):
    with get_db() as conn:
        user = conn.execute(
            "SELECT id, name, role FROM users WHERE id = ?", (user_id,)
        ).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="المستخدم غير موجود")
        return UserOut(**dict(user))
