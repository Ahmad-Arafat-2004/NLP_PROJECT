import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routes.auth import router as auth_router
from routes.faqs import router as faqs_router
from routes.chat_history import router as chat_history_router
from routes.analytics import router as analytics_router
from routes.courses import router as courses_router
from routes.notifications import router as notifications_router

@asynccontextmanager
async def lifespan(app):
    init_db()
    print("[API] All routes ready at http://localhost:8000")
    yield

app = FastAPI(title="MEU API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(faqs_router)
app.include_router(chat_history_router)
app.include_router(analytics_router)
app.include_router(courses_router)
app.include_router(notifications_router)

@app.get("/health")
def health():
    return {"status": "ok", "llm": False}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
