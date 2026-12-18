# INGCO Asboblar Do'koni — Web & Telegram Mini App

## Stack
- **Backend**: Python, Django 5, Django REST Framework, SimpleJWT, django-filter, drf-spectacular (Swagger at `/api/docs/`), aiogram v3 (Telegram WebApp Bot).
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query, Zustand, React Router, Telegram WebApp SDK.

## Ishga tushirish

### 1. Backend (Django DRF)
```bash
cd backend
cp .env.example .env
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_ingco
.venv/bin/python manage.py runserver 0.0.0.0:8000
```

Windows PowerShell’da virtual muhitni `python -m venv .venv` bilan yarating, paketlarni `.venv\Scripts\python.exe -m pip install -r requirements.txt` bilan o‘rnating va yuqoridagi `.venv/bin/python` o‘rniga `.venv\Scripts\python.exe` ishlating. Mavjud `db.sqlite3` katalogni o‘z ichiga oladi. Bo‘sh bazada `migrate` va `seed_ingco` buyruqlarini ishlating.

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run build   # production build tekshirish
npm run dev     # http://localhost:5173
```

### 3. Telegram WebApp Bot
`.env` faylida `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBAPP_URL` (HTTPS URL) va `TELEGRAM_ADMIN_CHAT_ID` ni kiriting, so'ng:
```bash
cd backend
.venv/bin/python manage.py run_bot
```

### Yagona vitrina

Mahalliy manzil http://localhost:5173/ . Ishlab chiqarish uchun frontend ichida npm run build buyrug‘ini ishlating. Vite fayllarni dist jildiga yig‘adi. Server /api/ so‘rovlarini Django’ga, ilova yo‘llarini index.html ga yo‘naltiradi.
