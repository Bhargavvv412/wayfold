# Wayfold

A visual workflow editor. Build a workflow as a graph of steps, save it, and export it. It also lists the Claude Code skills and MCP servers installed on your machine (names only, configs are never read out).

- `api/`: FastAPI + SQLAlchemy (SQLite, `wayfold.db`)
- `web/`: React + TypeScript + Vite, graph editor built on `@xyflow/react`

## Run

API (port 8000):

```sh
cd api
python -m venv .venv && .venv/bin/pip install fastapi uvicorn sqlalchemy pytest httpx
.venv/bin/python -m uvicorn app.main:app --port 8000
```

Web (port 5173, proxies `/api` to the API):

```sh
cd web
npm install
npm run dev
```

## API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/workflow` | Load the saved workflow (null if none) |
| PUT | `/api/workflow` | Save the workflow |
| GET | `/api/local` | Names of local Claude Code skills and MCP servers |

## Test

```sh
cd api && .venv/bin/pytest
cd web && npm test
```
