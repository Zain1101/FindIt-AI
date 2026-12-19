# FindIt AI — Campus Lost & Found

A Web Engineering & AI semester project using Next.js (React), FastAPI, JWT authentication, MongoDB and retrieval-augmented chat with Groq.

## Features
- Public feed, lost/found filters, search and report details.
- Registration/login, JWT expiry, PBKDF2 password hashing and server-side ownership checks.
- Create, edit, delete and resolve/reopen reports. Optional JPG/PNG/WebP uploads.
- AI assistant that retrieves candidate open reports, optionally uses MiniLM sentence embeddings, and sends matching text to Groq. No matching report means no invented answer.
- Responsive dashboard, user-specific report list, and transparent AI/fallback indicators.
- MongoDB Atlas stores users, reports and compressed JPEG images together; no separate image-hosting account is necessary.
- Local SQLite demo mode is used ONLY when MONGODB_URI is blank. Local demo data does **not** synchronize between devices. Setting a MongoDB URI switches storage rather than migrating SQLite data.

## Requirements
- Node.js 20.9 or newer (prefer an active LTS version), npm.
- Python 3.11 or 3.12 and Git.
- MongoDB Atlas and Groq API key for the complete shared-data/LLM demonstration.
- Internet for first dependency install, Atlas and Groq. Optional neural model downloads once per device.

## 1. Mac setup
Unzip this project and open its folder in VS Code. In terminal 1:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```
Edit the backend/.env file using the instructions below, or leave MongoDB and Groq blank to test locally first.
```bash
python -m uvicorn main:app --reload --port 8000
```
In terminal 2, from the project root:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000. FastAPI Swagger: http://localhost:8000/docs. Backend health: http://localhost:8000/health.

## 2. Windows setup (PowerShell)
In terminal 1:
```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```
If Python 3.11 is installed instead, use py -3.11. Direct invocation avoids PowerShell execution-policy issues. In terminal 2:
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:3000.

## 3. Configure MongoDB Atlas (shared Mac + Windows)
1. Create an Atlas project/cluster and a database user with read/write permissions to the findit_ai database.
2. In Network Access, allow the IP address of each computer's network when needed. Avoid permitting all IPs.
3. Use Connect → Drivers, copy the MongoDB connection string, fill in the database username/password (URL-encode special characters in credentials), and paste into the backend/.env file.
4. Generate a secure JWT secret with python -c "import secrets; print(secrets.token_urlsafe(48))" and paste it into JWT_SECRET. Use the same secret on both laptops if you need shared token validation.
5. Restart FastAPI. Visit /health and verify storage is mongodb.
6. Never commit .env or database credentials. If using the local demo first, create fresh accounts/reports after switching to Atlas.

## 4. Configure AI
Create a Groq API key at https://console.groq.com/keys. Put it into backend/.env:
```dotenv
GROQ_API_KEY=your_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```
Model availability depends on your account and provider. If unavailable, select an accessible model in Groq and update GROQ_MODEL. Restart FastAPI. The chatbot still retrieves matching items without a working key and clearly labels its fallback. Groq receives the question and retrieved report descriptions, not the user password or contact fields.

For optional neural semantic retrieval (recommended for the AI viva), inside the activated backend environment:
```bash
python -m pip install -r requirements-ai.txt
```
Set USE_EMBEDDINGS=1 in backend/.env and restart. First search downloads all-MiniLM-L6-v2; subsequent requests use the cached model. It combines embedding similarity with keyword relevance and color/type filtering. If loading fails it reverts to keyword matching. This feature requires internet on first use and was not tested here. Keyword fallback uses normalized synonyms and weighted overlap; it is not a neural embedding model.

## 5. Demo and testing
1. Register an account. Select Report an item and publish a found black water bottle near the library.
2. Add a lost wallet and a found set of keys.
3. Open AI assistant and ask "I lost my black water bottle. Did anyone find it?"
4. Open a returned candidate and inspect details.
5. Open My reports and mark the bottle resolved. Ask again: resolved items are excluded.
6. Register another account to verify public visibility and that reports can only be edited by owners.
7. Optional synthetic seed data: while the backend is running, run python seed_demo.py from backend. It creates six clearly labeled sample reports and prints a demo account. Don't treat them as real reports.
8. Run automated local API tests from backend:
```bash
python -m unittest -v test_api
```
These exercise temporary SQLite storage, authentication, ownership protections, image validation and chatbot retrieval without external services. The test module imports main on startup; leave MONGODB_URI blank (or temporarily use a separate test environment) before running offline tests.

## 6. GitHub and cross-platform demonstration
Create a new **empty private** GitHub repository. In the project root on Mac:
```bash
git init
git add .
git status
git commit -m "Build FindIt AI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/FindIt-AI.git
git push -u origin main
```
On Windows:
```powershell
git clone https://github.com/YOUR_USERNAME/FindIt-AI.git
cd FindIt-AI
```
Follow Windows setup above. Copy your backend .env securely, outside Git. Install dependencies separately (including optional AI dependencies if used). Use the same Atlas database to share reports and images. After later changes use git pull on Windows. Do not commit runtime database files, dependencies or secrets.

## Architecture
Browser → Next.js React dashboard → FastAPI REST API → MongoDB Atlas (or local SQLite demo).
Chat question → intent and candidate retrieval → optional MiniLM hybrid ranking → Groq prompt with matching report text → answer plus report cards.

The frontend is a client-rendered dashboard inside Next.js App Router, with internal navigation for browse/chat/report/my reports.

## API endpoints
- GET /health, /reports, /reports/{id}, /reports/{id}/image
- POST /auth/register, /auth/login; GET /auth/me
- GET /reports/mine; POST /reports; PUT /reports/{id}
- PATCH /reports/{id}/status; DELETE /reports/{id}
- POST /chat

## Project structure
```
FindIt-AI/
  backend/
    main.py              FastAPI routes, auth, image handling
    storage.py           MongoDB / SQLite persistence
    search.py            report retrieval / optional embeddings
    test_api.py           local automated API tests
    seed_demo.py          optional fictional sample data
    requirements.txt
    requirements-ai.txt
    .env.example
  frontend/
    app/
      layout.jsx
      page.jsx           React dashboard and views
      globals.css
    package.json
    .env.local.example
  .gitignore
  README.md
```

## Limitations
Student-project MVP: no email verification, production rate limiting, moderation, password resets, real-time notifications, payment or image-based matching. Contact fields are deliberately public, so use campus/opt-in contact details only; avoid sensitive information. JWT tokens stored in sessionStorage for demonstration; production should use hardened cookie/session design, HTTPS and additional security controls. MongoDB currently reads the small report collection for filtering/ranking; larger deployments should use indexed queries and vector search. Groq may be unavailable or produce inaccurate wording: source report cards remain the basis for checking matches.
