# System Architecture

## 1. Architecture Style

- Pattern: Client-Server with service-layer backend
- Frontend: React SPA (Vite)
- Backend: Express REST API
- Data stores:
  - PostgreSQL: assignments + sandbox execution tables
  - MongoDB: query attempt logs (optional)

## 2. Context Diagram

```mermaid
flowchart LR
  U["Student"] --> FE["React Frontend"]
  FE --> API["Express API"]
  API --> PG["PostgreSQL Sandbox"]
  API --> MG["MongoDB Attempts"]
  API --> LLM["LLM Provider"]
```

## 3. Component Diagram

```mermaid
flowchart TD
  A["Routes"] --> B["Assignment Service"]
  A --> C["Hint Service"]
  B --> D["SQL Guards"]
  B --> E["PostgreSQL Pool"]
  B --> F["Attempt Model"]
  C --> G["OpenAI Client"]
  C --> H["Hint Output Filter"]
```

## 4. Request Lifecycle

### 4.1 Execute Query

1. Frontend posts query to `/api/assignments/:id/execute`.
2. Backend loads assignment metadata and `allowed_tables`.
3. SQL guards normalize and validate query.
4. Query runs in read-only transaction with timeout.
5. Result rows (max 200) returned to frontend.
6. Attempt metadata saved to MongoDB if connected.

### 4.2 Get Hint

1. Frontend posts query to `/api/assignments/:id/hint`.
2. Backend loads assignment + table schema context.
3. Hint service sends strict hint-only prompt to LLM.
4. Output is filtered for solution leakage.
5. Safe hints are returned; fallback hints used on failure.

## 5. Data Ownership

- PostgreSQL `assignments` table is source-of-truth for assignment metadata.
- PostgreSQL practice tables are pre-seeded by admin.
- MongoDB stores operational logs of user attempts.

## 6. Failure Handling Strategy

- PostgreSQL connection failure: API startup fails fast.
- MongoDB failure: app continues, logs skipped.
- LLM failure: deterministic fallback hint returned.
- Validation failure: 400 with readable error message.
