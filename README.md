# SQL Query Agent

A full-stack natural language to SQL web application built with **FastAPI**, **LangChain + Google Gemini**, **SQLite**, and **React (Vite + Tailwind CSS)**. Ask plain-English questions about your database, inspect the generated `SELECT` query, execute it safely in read-only mode, view plain-English summaries, and save or re-run frequent queries.

---

## Features

- **Natural Language to SQL:** Translates plain-English questions into valid SQLite `SELECT` queries with human-readable explanations using Gemini (`gemini-3.5-flash` / `gemini-3.5-flash-lite`).
- **Two-Layer Read-Only Safety:** Blocks DDL/DML statements (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, etc.) via query validation and connects to SQLite using a strict read-only URI (`?mode=ro`).
- **AI Result Summarization:** Automatically summarizes returned rows into concise, plain-English insights.
- **Saved Queries & Execution History:** Bookmark useful queries with custom titles, re-run them anytime against live data, and inspect past query logs stored in a separate metadata database (`app_data.db`).
- **Live Schema Viewer:** Browse database tables (`departments`, `employees`, `customers`, `products`, `orders`) and column types directly in the UI.

---

## Project Structure

```text
sql-query-agent/
├── Backend/
│   ├── routes/
│   │   └── queries.py         # FastAPI endpoints for generate, execute, saved queries & history
│   ├── app_db.py              # Metadata SQLite DB (saved_queries, query_history)
│   ├── database.py            # Sample SQLite DB initialization & schema inspection
│   ├── query_executor.py      # Read-only SQLite execution helper
│   ├── sql_generator.py       # LangChain + Gemini structured SQL generation & safety checks
│   ├── summarizer.py          # Plain-English result summarizer
│   ├── main.py                # FastAPI app entrypoint & CORS config
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables (GOOGLE_API_KEY)
├── Frontend/
│   ├── src/
│   │   ├── components/        # Navbar, QueryInput, SQLDisplay, QueryResults, SchemaViewer, etc.
│   │   ├── lib/
│   │   │   └── api.js         # Centralized REST API client
│   │   ├── pages/             # Dashboard.jsx, History.jsx, QueryDetail.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vercel.json            # SPA rewrite rules for React Router on Vercel
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Python 3.10+**
- **Node.js 18+** and **npm**
- **Google Gemini API Key** ([Google AI Studio](https://google.com))

---

## Local Setup

### 1. Backend Setup

```bash
cd Backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create `Backend/.env` and add your Gemini API key:
```env
GOOGLE_API_KEY=your_google_gemini_api_key_here
```

Start the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```
API docs will be live at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd Frontend
npm install
```

*(Optional)* Create `Frontend/.env` to override the default backend URL (`http://localhost:8000`):
```env
VITE_API_URL=http://localhost:8000
```

Start the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Starter Setup Reference (From Scratch)

If scaffolding the frontend from scratch with Vite and Tailwind CSS v4:

```bash
npm create vite@latest Frontend -- --template react
cd Frontend
npm install
npm install -D tailwindcss @tailwindcss/vite
npm install react-router-dom
```

**`Frontend/vite.config.js`:**
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**`Frontend/src/index.css`:**
```css
@import "tailwindcss";
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/queries/generate` | Convert a natural language question into a SQLite `SELECT` query + explanation |
| `POST` | `/api/queries/execute` | Validate and run SQL in read-only mode, log history, and return rows + summary |
| `POST` | `/api/queries/save` | Save a query with a title |
| `GET` | `/api/queries` | List all saved queries |
| `GET` | `/api/queries/{id}` | Get details for a specific saved query |
| `POST` | `/api/queries/{id}/execute` | Re-run a saved query |
| `DELETE` | `/api/queries/{id}` | Delete a saved query |
| `GET` | `/api/queries/history` | Retrieve query execution history |
| `GET` | `/api/database/schema` | Inspect tables and columns in `sample_data.db` |

---

## Publishing to GitHub (`gh` CLI)

From the root `sql-query-agent/` directory:

```bash
git init
git add .
git status   # Verify Backend/.env, venv/, node_modules/, and *.db are NOT listed
git commit -m "Initial commit: full-stack SQL Query Agent app"
gh repo create sql-query-agent --public --source=. --remote=origin --push
```

---

## Deployment

### 1. Deploy Backend on Render

1. Push your repository to GitHub.
2. Log in to [Render](https://render.com) and click **New + → Web Service**.
3. Connect your `sql-query-agent` GitHub repository and configure the service:
   - **Name:** `sql-query-agent-api`
   - **Root Directory:** `Backend`
   - **Runtime:** `Python 3`
   - **Build Command:**
     ```bash
     pip install -r requirements.txt
     ```
   - **Start Command:**
     ```bash
     uvicorn main:app --host 0.0.0.0 --port $PORT
     ```
4. Under **Environment Variables**, add:
   - `GOOGLE_API_KEY`: `your_google_gemini_api_key_here`
   - `PYTHON_VERSION`: `3.11.9` *(optional, ensures consistent Python runtime)*
5. Click **Create Web Service** and copy your live Render URL (e.g., `https://onrender.com`).

> **Note on SQLite on Render:** Render's free tier uses an ephemeral filesystem—`sample_data.db` re-initializes automatically on startup, while `app_data.db` (saved queries/history) resets when the service restarts or spins down. Attach a Render Persistent Disk if you need saved queries to persist across redeploys.

### 2. Deploy Frontend on Vercel

1. Because this app uses `react-router-dom` (`/history`, `/queries/:id`), add **`Frontend/vercel.json`** so direct page refreshes don't return a `404` on Vercel:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. Log in to [Vercel](https://vercel.com) and click **Add New… → Project**.
3. Import your `sql-query-agent` repository and configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `Frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Under **Environment Variables**, add:
   - `VITE_API_URL`: `https://onrender.com` *(your Render URL, without a trailing slash)*
5. Click **Deploy** and copy your live Vercel URL (e.g., `https://vercel.app`).

### 3. Update CORS in `Backend/main.py`

In `Backend/main.py`, ensure your Vercel domain is allowed in `CORSMiddleware` so browser requests succeed in production:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://vercel.app",  # Replace with your actual Vercel URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

![alt text](image.png)