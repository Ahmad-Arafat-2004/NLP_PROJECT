# MEU AI Chatbot — Project Context for Claude

## Overview
Bilingual (Arabic/English) university chatbot for Middle East University (MEU).  
NLP course project, Dr. Maria Yousef.  
Stack: React (Vite) frontend + FastAPI backend + SQLite DB + fine-tuned Qwen2.5-3B LLM + RAG pipeline.

---

## How to Run

```bash
# Lightweight API server (no LLM — use for admin/DB work):
cd "D:\NLP PROJECT\backend"
python api_server.py          # starts instantly at http://localhost:8000

# Full server with LLM + RAG (slow start, needs GPU):
python server.py

# Frontend:
cd "D:\NLP PROJECT\frontend"
npm run dev                   # http://localhost:5173

# Seed the database (run once):
python seed.py

# Check DB state:
python check_db.py
```

---

## Directory Structure

```
D:\NLP PROJECT\
├── frontend\src\
│   ├── pages\
│   │   ├── LandingPage.jsx       — home/landing
│   │   ├── LoginPage.jsx         — student login
│   │   ├── ChatPage.jsx          — main chatbot UI
│   │   ├── AdminPanel.jsx        — admin dashboard (FAQs + analytics)
│   │   ├── StudentRoadmap.jsx    — degree roadmap with failed-course tracking
│   │   ├── StudentRoadmap.css    — roadmap styles
│   │   ├── RoadmapCS.jsx         — CS track (68 course cards)
│   │   ├── RoadmapSE.jsx         — SE track (68 cards)
│   │   ├── RoadmapCYBER.jsx      — Cybersecurity track (71 cards)
│   │   └── RoadmapAI.jsx         — AI/DS track (70 cards)
│   ├── components\
│   │   ├── layout\Navbar.jsx     — top nav with profile/settings modals
│   │   └── ui\
│   │       ├── GlowCard.jsx
│   │       ├── ParticleBackground.jsx
│   │       └── NeonGrid.jsx
│   ├── context\
│   │   ├── AuthContext.jsx       — login/logout, API_BASE, offline fallback
│   │   ├── LanguageContext.jsx   — lang toggle (ar/en)
│   │   └── ThemeContext.jsx      — dark/light toggle
│   └── data\
│       └── courseDescriptions.js — 277 course descriptions {CODE: {ar, en}}
│
├── backend\
│   ├── server.py                 — full server: LLM + RAG + all API routes
│   ├── api_server.py             — lightweight server: API routes only, no LLM
│   ├── database.py               — SQLite setup, init_db(), get_db() contextmanager
│   ├── models.py                 — Pydantic models
│   ├── seed.py                   — seeds users, FAQs, notifications
│   ├── check_db.py               — prints table row counts
│   ├── rag_retriever.py          — RAG retrieval
│   └── routes\
│       ├── auth.py               — POST /api/auth/login, GET /api/auth/user/{id}
│       ├── faqs.py               — CRUD /api/faqs/
│       ├── analytics.py          — POST /api/analytics/log, GET /api/analytics/summary
│       ├── courses.py            — GET/PUT/DELETE /api/courses/failed/{user_id}
│       ├── notifications.py      — GET/POST /api/notifications/
│       └── chat_history.py       — conversations + messages
│
└── models\
    ├── lora_adapter_Last\        — active LoRA adapter loaded by server.py
    └── merged_model_v8\          — final merged model (use after page file fix)
```

---

## Database Schema (SQLite — meu_chatbot.db)

```sql
users           (id TEXT PK, name, password SHA256, role admin|student, created_at, last_login)
conversations   (id TEXT PK, user_id FK, title, created_at, updated_at)
messages        (id TEXT PK, conversation_id FK, role user|assistant, content, created_at)
faqs            (id INT PK AUTOINCREMENT, question_ar*, question_en, answer_ar*, answer_en,
                 category, is_active INT, created_by FK users, created_at, updated_at)
query_logs      (id, user_id FK, conversation_id, query*, response_preview, category, resolved, response_time_ms, created_at)
failed_courses  (user_id FK, course_code, saved_at — PK: user_id+course_code)
notifications   (id, user_id FK nullable=broadcast, title_ar*, title_en, body_ar*, body_en, created_at)
notification_reads (notification_id FK, user_id FK — PK composite)
```

**Seeded data:**
- Admins: `202220358`, `202220300`, `202120250` — password: `P@ssw0rd`
- Student: `202300001` — password: `student123`
- 8 bilingual FAQs, 3 broadcast notifications

---

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/login | `{id, password}` → `{user: {id, name, role}}` |
| GET | /api/auth/user/{id} | user info |
| GET | /api/faqs/ | list all FAQs (optional ?active_only=true) |
| POST | /api/faqs/ | create FAQ |
| PUT | /api/faqs/{id} | update FAQ |
| DELETE | /api/faqs/{id} | delete FAQ |
| POST | /api/analytics/log | log a query |
| GET | /api/analytics/summary | total_queries, total_users, total_faqs, resolution_rate, weekly_queries, top_categories, top_queries |
| GET | /api/analytics/recent | recent query logs with user names |
| GET | /api/courses/failed/{user_id} | get failed course codes |
| PUT | /api/courses/failed/{user_id} | replace all failed courses `{course_codes: [...]}` |
| DELETE | /api/courses/failed/{user_id}/{code} | remove one failed course |
| GET | /api/notifications/{user_id} | user + broadcast notifications with is_read |
| POST | /api/notifications/mark-read/{id}/{user_id} | mark one read |
| POST | /api/notifications/mark-all-read/{user_id} | mark all read |
| POST | /api/notifications/ | create notification |
| POST | /api/chat | streaming chat (LLM) — only on server.py |

---

## Frontend Key Details

### AuthContext
- `API_BASE = 'http://localhost:8000'`
- Calls `POST /api/auth/login`
- **Offline fallback**: if backend down, accepts hardcoded admin IDs + any password ≥4 chars as student
- Persists user in `localStorage` key `meu_user`
- Exposes: `user`, `isAdmin`, `login()`, `logout()`, `API_BASE`

### LoginPage
- Fixed bug: was missing `await` on `login()` call → result was a Promise object → login appeared to freeze
- Shows `wrongCredentials` error message on failure

### AdminPanel
- Fetches FAQs from `GET /api/faqs/` and analytics from `GET /api/analytics/summary`
- All FAQ CRUD wired to API with try/catch and user-visible error messages
- `addFaq` error shown inline in the form (state: `faqError`)
- Backend `POST /api/faqs/` checks if `created_by` user exists before inserting (avoids FK violation when logged in via offline fallback)
- Stats, bar chart, pie chart, top queries all from API — no static data

### StudentRoadmap
- Mode state: `'view' | 'select' | 'edit'`
- Failed courses: stored in `localStorage` key `failedCourses_{userId}` (Set of course codes)
- Pending (edit mode selection): in-memory Set, not saved until confirm
- Course cards: lazy-loaded from 4 split files (Vite OXC 8MB parser limit workaround)
- All 277 cards have `data-code="COURSECODE"` attribute (added via PowerShell regex)
- Interaction via event delegation on `.roadmap-container` ref
- useRef polling to apply `dataset.failed/pending` after lazy components load
- 3-second hover tooltip: reads `data-code`, looks up `courseDescriptions.js[code][lang]`
- Layout: RTL flex — roadmap-container (right) + courses-banner sticky sidebar (left)
- `courses-banner`: `position: sticky; top: 80px; width: 210px`

### Navbar
- Profile modal: shows user initials, name, ID, role badge
- Settings modal: theme toggle + language toggle
- Both modals controlled by `showProfile` / `showSettings` state

### Back buttons
- All pages use `navigate(-1)` for back — works in normal nav flow
- If accessed directly (URL refresh), `-1` goes to browser home → acceptable behavior

---

## LLM / RAG Details

- **Model**: Qwen2.5-3B-Instruct + QLoRA (r=16, alpha=32, 4-bit NF4)
- **Active adapter**: `D:/NLP PROJECT/models/lora_adapter_Last`
- **Merged model**: `D:/NLP PROJECT/models/merged_model_v8` (use after Windows page file fix)
- **Dataset**: 3100 MEU synthetic conversations (ChatML format)
- **RAG data**: `D:/NLP PROJECT/data/RAG/` — MEU PDFs/TXTs
- **Page file**: C: 20GB + D: 40–60GB (set via registry, needs restart to activate)
- **Working library versions**: torch 2.6.0+cu124, unsloth 2026.4.8, peft 0.19.2.dev0, torchao 0.10.0

### System prompt behavior
- Answers only from RAG context — no hallucination
- Arabic only responses
- Greeting pattern → returns "كيف أقدر أساعدك؟" directly
- CJK token detection → cuts generation, uses RAG chunk as fallback
- Direct extraction (regex fast path) before LLM for numbers, codes, dates, times

---

## Known Issues & Decisions

| Issue | Fix |
|-------|-----|
| `addFaq` silently failed when backend offline or returned error | Added try/catch/finally + inline `faqError` state |
| FK violation on `created_by` when user not in DB (offline login) | `routes/faqs.py` checks user existence before INSERT |
| `server.py` too slow to start (loads LLM) for admin/DB testing | Created `api_server.py` — same port, no LLM |
| Login froze on wrong credentials | Missing `await` on `login()` → fixed |
| AdminPanel had all static data | Rewrote to fetch everything from API |
| Banner position was `position:fixed` overlapping content | Converted to `position:sticky` in flex layout |
| RTL flex order: banner appeared on wrong side | Swapped child order (roadmap-container first = right in RTL) |
| `data-code` regex not matching CRLF line endings | Used explicit `\r\n` in PowerShell replace |
| `print("✓")` Unicode error on Windows cp1252 | Replaced with `print("[OK]")` |
| `merged_model_v8` fails with error 1455 (paging file too small) | Page file set via registry — activate with restart |

---

## TODO / Not Yet Connected

- [ ] Navbar notifications → wire to `GET /api/notifications/{user_id}` (currently hardcoded array)
- [ ] StudentRoadmap failed courses → sync to `PUT /api/courses/failed/{user_id}` (currently localStorage only)
- [ ] ChatPage → log queries to `POST /api/analytics/log` when bot responds
- [ ] ChatPage → persist conversations via `POST /api/conversations/` + `POST /api/messages/`
