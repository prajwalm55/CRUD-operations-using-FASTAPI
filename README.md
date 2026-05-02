# Products — FastAPI + React + PostgreSQL

A small full-stack CRUD app: a React (Create React App + Tailwind) frontend that
talks to a FastAPI backend, which persists data in PostgreSQL via SQLAlchemy.
Useful as a clean starting template for "browser ↔ API ↔ database" projects.

## Table of contents

- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [How it works (architecture)](#how-it-works-architecture)
- [REST API](#rest-api)
- [Frontend deep dive](#frontend-deep-dive)
- [Backend deep dive](#backend-deep-dive)
- [Setup from scratch](#setup-from-scratch)
- [Running the app](#running-the-app)
- [All the commands we used](#all-the-commands-we-used)
- [Common issues](#common-issues)

---

## Tech stack

| Layer        | Technology                                                                 |
| ------------ | -------------------------------------------------------------------------- |
| Frontend     | React 18 (Create React App), Tailwind CSS v3, Axios                        |
| Backend      | Python 3.13, FastAPI, Uvicorn (ASGI server), Pydantic v2                   |
| ORM / DB     | SQLAlchemy 2.x, `psycopg` (psycopg3 binary), PostgreSQL                    |
| Tooling      | npm, PostCSS + Autoprefixer (for Tailwind), Python venv                    |
| Dev plumbing | CRA dev proxy (`/products` → `127.0.0.1:8000`), CORS middleware on FastAPI |

---

## Repository layout

```
fastapi-demo-products-get-post1/
├── backend/                      # FastAPI service
│   ├── main.py                   # FastAPI app + 5 product endpoints
│   ├── database.py               # SQLAlchemy engine, Session, get_db dependency
│   ├── database_models.py        # ORM model: ProductORM (table = "products")
│   ├── models.py                 # Pydantic schemas: ProductCreate / Update / Read
│   └── requirements.txt          # Python dependencies
│
├── frontend/                     # React app (Create React App)
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── api/
│   │   │   ├── http.js           # axios instance + extractError helper
│   │   │   └── productsApi.js    # list / get / create / update / remove
│   │   ├── components/
│   │   │   ├── Header.js         # title + tagline
│   │   │   ├── ProductForm.js    # "Add product" form (own validation)
│   │   │   ├── ProductList.js    # list card, skeletons, empty state
│   │   │   ├── ProductRow.js     # row in view / edit mode
│   │   │   ├── ConfirmDialog.js  # generic delete-confirm modal
│   │   │   ├── ToastStack.js     # bottom-right toast container
│   │   │   └── Spinner.js        # shared spinner
│   │   ├── hooks/
│   │   │   ├── useProducts.js    # CRUD wrapper + load state
│   │   │   └── useToasts.js      # toast queue with timers
│   │   ├── App.js                # composes the above
│   │   ├── index.js              # CRA entry
│   │   └── index.css             # Tailwind layers + base/component styles
│   ├── tailwind.config.js        # custom keyframes, content paths
│   ├── postcss.config.js         # tailwindcss + autoprefixer plugins
│   ├── package.json              # `proxy: "http://127.0.0.1:8000"` lives here
│   ├── .env.development          # PORT=8080 (CRA dev server port)
│   └── .env.example              # documents REACT_APP_API_BASE
│
├── myenv/                        # Python virtualenv (gitignored)
├── run-backend.sh                # convenience launcher (./run-backend.sh)
└── README.md                     # you are here
```

---

## How it works (architecture)

End-to-end picture of a request from a button click to a row in Postgres:

```mermaid
flowchart LR
    user["User<br/>(Browser)"] -->|"clicks 'Add'"| form["ProductForm.js<br/>(validates input)"]
    form -->|"onSubmit(payload)"| hook["useProducts.create()"]
    hook -->|"http.post('/products')"| axios["api/http.js<br/>(axios)"]
    axios -->|"http://localhost:8080/products"| cra["CRA dev server<br/>(port 8080)"]
    cra -->|"proxy /products"| uvicorn["Uvicorn<br/>(port 8000)"]
    uvicorn --> fastapi["FastAPI app<br/>(backend/main.py)"]
    fastapi -->|"Pydantic validate<br/>ProductCreate"| route["add_product()"]
    route -->|"db.add() + commit()"| sqla["SQLAlchemy<br/>(database.py)"]
    sqla -->|"INSERT"| pg[("PostgreSQL<br/>products table")]
    pg -->|"row + id"| sqla
    sqla --> route
    route -->|"ProductRead JSON"| fastapi
    fastapi -->|"201 Created"| uvicorn
    uvicorn --> cra
    cra --> axios
    axios --> hook
    hook -->|"reload list"| list["ProductList.js"]
    hook -->|"onSuccess('Product added.')"| toast["ToastStack.js"]
```

Three things are worth highlighting in that picture:

1. **CRA dev proxy.** `frontend/package.json` has `"proxy": "http://127.0.0.1:8000"`. In dev, the browser only ever talks to `localhost:8080`; CRA forwards anything it doesn't recognize (like `/products`) to FastAPI. No CORS preflight, no extra config.
2. **FastAPI + Pydantic boundary.** Incoming JSON is parsed into `ProductCreate`; outgoing rows are serialized through `ProductRead` (`from_attributes=True` lets it read directly from the SQLAlchemy ORM object).
3. **SQLAlchemy session per request.** `database.py:get_db` is wired in via FastAPI's `Depends()` so every endpoint gets its own short-lived DB session and the connection is always closed.

---

## REST API

Base URL: `http://127.0.0.1:8000` (or just `/` if you go through the CRA proxy).

| Method | Path             | Purpose                | Body (JSON)                         | Success      |
| ------ | ---------------- | ---------------------- | ----------------------------------- | ------------ |
| GET    | `/`              | Health/greeting        | —                                   | `200`, text  |
| GET    | `/products`      | List all products      | —                                   | `200`, array |
| GET    | `/products/{id}` | Get one                | —                                   | `200` / 404  |
| POST   | `/products`      | Create                 | `{ name, price, quan }`             | `201`        |
| PUT    | `/products/{id}` | Update (partial)       | any subset of `{ name,price,quan }` | `200` / 404  |
| DELETE | `/products/{id}` | Delete                 | —                                   | `204` / 404  |

Schemas (in `backend/models.py`):

- `ProductCreate` — `name: str`, `price: float ≥ 0`, `quan: int ≥ 1` (default 1).
- `ProductUpdate` — same fields, all optional, validated only when present.
- `ProductRead` — `id, name, price, quan` returned to the client.

Quick smoke-test with curl:

```bash
curl http://127.0.0.1:8000/products
curl -X POST http://127.0.0.1:8000/products \
  -H 'content-type: application/json' \
  -d '{"name":"Notebook","price":19.99,"quan":3}'
curl -X PUT http://127.0.0.1:8000/products/1 \
  -H 'content-type: application/json' \
  -d '{"price":15.00}'
curl -X DELETE http://127.0.0.1:8000/products/1 -i
```

Or open the auto-generated docs at `http://127.0.0.1:8000/docs`.

---

## Frontend deep dive

### What each file does

- **`src/api/http.js`** — single axios instance. Reads `REACT_APP_API_BASE` (empty in dev so the CRA proxy takes over). Also exports `extractError(err, fallback)` which turns FastAPI's `detail` (string or Pydantic array) into a human message.
- **`src/api/productsApi.js`** — five thin wrappers: `list`, `get`, `create`, `update`, `remove`.
- **`src/hooks/useProducts.js`** — owns the `items` array and `loading` flag, exposes `load`, `create`, `update`, `remove`. All errors flow into a single `onError` callback so the UI doesn't have to remember to try/catch.
- **`src/hooks/useToasts.js`** — manages a queue of `{id, type, text, leaving}` toasts, with timers cleaned up on unmount and a 260 ms exit animation before the toast actually unmounts.
- **`src/components/Header.js`** — gradient-text title with a small icon tile.
- **`src/components/ProductForm.js`** — the "Add product" form. Local validation (`name` required, `price ≥ 0`, `quan ≥ 1`), disables every field while saving, resets on success.
- **`src/components/ProductList.js`** — list card. Three pulsing skeleton rows during load, friendly empty-state, item-count pill in the header.
- **`src/components/ProductRow.js`** — owns its own `editing` and `busy` state so editing one row doesn't cause the whole list to re-render.
- **`src/components/ConfirmDialog.js`** — generic, reusable modal: glass card on a blurred backdrop, `Esc` / backdrop / Cancel all dismiss, `busy` prop disables both buttons and shows a spinner while the request is in flight.
- **`src/components/ToastStack.js`** — bottom-right stack with an `aria-live` region. Each toast has its own colored accent stripe and a `×` close button.
- **`src/components/Spinner.js`** — shared CSS spinner.
- **`src/index.css`** — three Tailwind layer directives plus an `@layer base` for the animated gradient body and floating "blob" pseudo-elements, and `@layer components` for `.card`, `.btn` (and variants), `.field`, `.title-shimmer`, `.toast-*`, `.modal*`, `.spinner`, `.qty-pill`, etc.
- **`tailwind.config.js`** — `content` paths set to `./src/**/*.{js,jsx,ts,tsx}`; custom keyframes `bg-pan`, `blob-a`, `blob-b`, `title-shimmer`, `app-in`, `row-in`, `msg-in`, `toast-in/out`, `backdrop-in`, `modal-in`.
- **`postcss.config.js`** — wires Tailwind + Autoprefixer into CRA's PostCSS pipeline.
- **`package.json`** — note the `"proxy": "http://127.0.0.1:8000"` field; that's how `/products` reaches FastAPI in dev.

### How the UI flows

```mermaid
flowchart TD
    App[App.js] --> Header
    App --> Form[ProductForm.js]
    App --> List[ProductList.js]
    App --> Modal[ConfirmDialog.js]
    App --> Toasts[ToastStack.js]

    App -. uses .-> useProducts
    App -. uses .-> useToasts

    List --> Row[ProductRow.js]

    useProducts -. calls .-> productsApi[api/productsApi.js]
    productsApi -. via .-> http[api/http.js]

    Form -- onSubmit --> App
    Row -- onUpdate / onAskDelete --> App
    App -- onConfirm --> useProducts
    useProducts -- onError --> useToasts
```

---

## Backend deep dive

### What each file does

- **`backend/main.py`** — creates the FastAPI app, applies CORS middleware (`allow_origins=["*"]` for dev convenience), calls `Base.metadata.create_all(...)` so the `products` table is auto-created at startup, then defines the five routes. A small `_get_product_or_404` helper centralizes the "find or 404" path used by GET-by-id, PUT, and DELETE.
- **`backend/database.py`** — builds the SQLAlchemy `engine`, the `Session` factory, and a `get_db` generator that yields one session per request and closes it in `finally`. The DB URL is hard-coded for local dev: `postgresql+psycopg://postgres:4239@localhost:5432/prajwal`.
- **`backend/database_models.py`** — declarative `Base` and the `ProductORM` model (`id`, `name`, `price`, `quan`). `__tablename__ = "products"`.
- **`backend/models.py`** — Pydantic v2 schemas: `ProductCreate`, `ProductUpdate` (all-optional for partial PUT), `ProductRead` (uses `model_config = ConfigDict(from_attributes=True)` to read straight off the ORM instance).
- **`backend/requirements.txt`** — `fastapi`, `uvicorn[standard]`, `sqlalchemy`, `psycopg[binary]`.

### Database

PostgreSQL with one table, created automatically by SQLAlchemy on startup:

```sql
-- equivalent to what create_all() emits
CREATE TABLE products (
  id    INTEGER PRIMARY KEY,
  name  VARCHAR NOT NULL,
  price DOUBLE PRECISION NOT NULL,
  quan  INTEGER NOT NULL DEFAULT 1
);
```

To use a different database, edit `db_url` in `backend/database.py` (or refactor it to read `os.environ["DATABASE_URL"]`).

---

## Setup from scratch

### Prerequisites

- Python 3.11+ (we used 3.13)
- Node.js 18+ recommended (CRA still works on 14, but newer is better)
- PostgreSQL running locally on port 5432, with a database matching the `db_url` in `backend/database.py`

### 1. Clone and create the Python virtualenv

```bash
git clone <this-repo>
cd fastapi-demo-products-get-post1
python3 -m venv myenv
source myenv/bin/activate
pip install -r backend/requirements.txt
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

---

## Running the app

You need **two terminals** open at the same time.

### Terminal 1 — backend

From the project root:

```bash
./run-backend.sh
```

That script activates `myenv` and runs `uvicorn main:app --reload --app-dir backend`. The equivalent manual version:

```bash
source myenv/bin/activate
cd backend
uvicorn main:app --reload
```

You should see:

```
INFO:     Will watch for changes in these directories: ['.../backend']
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

Visit `http://127.0.0.1:8000/docs` for the interactive Swagger UI.

### Terminal 2 — frontend

```bash
cd frontend
npm start
```

CRA will print:

```
Local:            http://localhost:8080
```

Open that URL. The page loads, calls `GET /products` (proxied to FastAPI), and you can add / edit / delete products.

---

## All the commands we used

Every command we ran during development, in roughly chronological order:

### Project bootstrap (already done — for reference)

```bash
# Python venv + backend deps
python3 -m venv myenv
source myenv/bin/activate
pip install fastapi "uvicorn[standard]" sqlalchemy "psycopg[binary]"
pip freeze > backend/requirements.txt

# React app (Create React App)
npx create-react-app frontend
cd frontend
npm install axios
```

### Backend folder restructure

```bash
mkdir -p backend
git mv main.py database.py database_models.py models.py requirements.txt backend/
```

### Tailwind CSS setup (inside frontend/)

```bash
cd frontend
npm install -D tailwindcss@^3 postcss autoprefixer
npx tailwindcss init -p          # generates tailwind.config.js + postcss.config.js
```

### Day-to-day

```bash
# Start backend (project root)
./run-backend.sh
# or:
source myenv/bin/activate && cd backend && uvicorn main:app --reload

# Start frontend (in frontend/)
npm start

# Free port 8000 if a stale uvicorn is squatting on it
lsof -nP -iTCP:8000 -sTCP:LISTEN
kill -9 <PID>

# Smoke test API
curl http://127.0.0.1:8000/products
```

### Production build (frontend)

```bash
cd frontend
npm run build         # outputs static files to frontend/build/
```

Serve `frontend/build/` from any static host. In production set:

```
REACT_APP_API_BASE=https://your-backend.example.com
```

before running `npm run build`, so the bundle calls the public API URL directly (the CRA proxy is dev-only).

---

## Common issues

**"Error loading ASGI app. Could not import module 'main'."**
You started uvicorn from the project root after we moved files into `backend/`. Either `cd backend` first, or run `./run-backend.sh`.

**Browser shows 500 / "Proxy error: Could not proxy request /products … ETIMEDOUT"**
The frontend is up but the backend isn't. Start it (see above). The 500 is CRA's dev proxy reporting the upstream is unreachable, not a real FastAPI error.

**Address already in use on port 8000**
A previous uvicorn reloader is still holding the socket. Find and kill it:

```bash
lsof -nP -iTCP:8000
kill -9 <PID>
```

**Tailwind classes have no effect even after editing**
You added `tailwind.config.js` / `postcss.config.js` while `npm start` was already running. PostCSS only reads those at boot. Stop `npm start` (Ctrl+C), then `npm start` again.

**Cannot connect to Postgres**
Edit `db_url` in `backend/database.py` to match your local Postgres credentials and database name. The DB itself must already exist; SQLAlchemy will only auto-create the `products` table inside it.
