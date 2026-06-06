from pydantic import BaseModel
from typing import Optional
from datetime import datetime
class LoginRequest(BaseModel):
    id: str
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    role: str

class LoginResponse(BaseModel):
    success: bool
    user: Optional[UserOut] = None
    message: Optional[str] = None

class RegisterRequest(BaseModel):
    id: str
    name: str
    password: str
class ConversationCreate(BaseModel):
    user_id: str
    title: Optional[str] = "محادثة جديدة"

class ConversationOut(BaseModel):
    id: str
    user_id: str
    title: str
    created_at: str
    updated_at: str
class MessageCreate(BaseModel):
    conversation_id: str
    role: str
    content: str

class MessageOut(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    created_at: str
class FAQCreate(BaseModel):
    question_ar: str
    question_en: Optional[str] = None
    answer_ar: str
    answer_en: Optional[str] = None
    category: Optional[str] = "عام"
    is_active: Optional[bool] = True
    created_by: Optional[str] = None

class FAQUpdate(BaseModel):
    question_ar: Optional[str] = None
    question_en: Optional[str] = None
    answer_ar: Optional[str] = None
    answer_en: Optional[str] = None
    category: Optional[str] = None
    is_active: Optional[bool] = None

class FAQOut(BaseModel):
    id: int
    question_ar: str
    question_en: Optional[str]
    answer_ar: str
    answer_en: Optional[str]
    category: str
    is_active: bool
    created_by: Optional[str]
    created_at: str
    updated_at: str
class QueryLogCreate(BaseModel):
    user_id: Optional[str] = None
    conversation_id: Optional[str] = None
    query: str
    response_preview: Optional[str] = None
    category: Optional[str] = "عام"
    resolved: Optional[bool] = True
    response_time_ms: Optional[int] = None
class FailedCoursesUpdate(BaseModel):
    course_codes: list[str]

class CompletedCoursesUpdate(BaseModel):
    course_codes: list[str]
class NotificationCreate(BaseModel):
    user_id: Optional[str] = None
    title_ar: str
    title_en: Optional[str] = None
    body_ar: str
    body_en: Optional[str] = None

class NotificationOut(BaseModel):
    id: int
    user_id: Optional[str]
    title_ar: str
    title_en: Optional[str]
    body_ar: str
    body_en: Optional[str]
    is_read: bool
    created_at: str
