# CipherSQLStudio

A browser-based SQL learning platform. Students practice SQL queries against pre-configured assignments, run them in real-time against PostgreSQL, and get hint-only guidance from an LLM.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Editor | Monaco Editor |
| Styling | Vanilla SCSS (mobile-first, BEM) |
| Server | Node.js + Express |
| Sandbox DB | PostgreSQL (query execution) |
| Persistence | MongoDB Atlas (assignments, attempts, users) |
| LLM | Google Gemini API (hint generation) |
| Auth | JWT + bcrypt |

### Why these choices?

- **PostgreSQL** for the sandbox because assignments need relational data with proper SQL support (joins, CTEs, window functions).
- **MongoDB** for persistence because assignments have flexible nested schemas (sample tables with varying columns/rows) that map naturally to documents.
- **Vanilla SCSS** to demonstrate fundamental CSS skills — variables for the design system, mixins for responsive breakpoints and reusable patterns, nesting for component scoping, and partials for separation.
- **Gemini API** for hints because it's free-tier friendly and supports system instructions for prompt engineering.

## Folder Structure

```
CipherSchoolAssignment/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthPage.jsx      # login/signup page
│   │   │   └── Header.jsx        # nav bar with user info
│   │   ├── styles/
│   │   │   ├── _variables.scss   # design tokens (colors, fonts, breakpoints)
│   │   │   ├── _mixins.scss      # respond-up, panel, glassmorphism helpers
│   │   │   ├── _base.scss        # reset, body, animations
│   │   │   ├── _layout.scss      # grid system, header, workspace
│   │   │   ├── _components.scss  # cards, buttons, tables, editor
│   │   │   ├── _auth.scss        # login/signup form styles
│   │   │   └── main.scss         # imports all partials
│   │   ├── App.jsx               # main app (state, workspace UI)
│   │   ├── api.js                # fetch wrapper with auth headers
│   │   └── main.jsx              # react entry point
│   └── index.html
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js            # loads .env vars
│   │   │   ├── postgres.js       # pg pool
│   │   │   └── mongo.js          # mongoose connection
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js  # optional JWT extraction
│   │   │   └── errorHandler.js   # 404 + global error handler
│   │   ├── models/
│   │   │   ├── Assignment.js     # mongoose schema
│   │   │   ├── Attempt.js        # tracks query attempts
│   │   │   └── User.js           # name, email, hashed password
│   │   ├── routes/
│   │   │   ├── assignmentRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   └── healthRoutes.js
│   │   ├── services/
│   │   │   ├── assignmentService.js  # fetch assignments, execute queries
│   │   │   ├── authService.js        # register, login, JWT
│   │   │   ├── hintService.js        # Gemini prompt + safety filters
│   │   │   └── sandboxService.js     # PostgreSQL schema setup
│   │   ├── utils/
│   │   │   └── sqlGuards.js      # query validation + sanitization
│   │   └── scripts/
│   │       └── seedAssignments.js # seeds sample assignments
│   ├── .env.example
│   └── app.js, index.js
└── package.json                  # workspaces: client + server
```

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL running locally
- MongoDB (local or Atlas connection string)
- Google Gemini API key (free at https://aistudio.google.com/apikey)

### 1. Install dependencies

```bash
npm install
```

This installs both client and server dependencies via npm workspaces.

### 2. Set up environment variables

```bash
cp server/.env.example server/.env
```

Fill in `server/.env`:

```
PORT=4000
CLIENT_ORIGIN=http://localhost:5173

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=ciphersqlstudio

MONGO_URI=mongodb+srv://your_atlas_uri
# or mongodb://localhost:27017/ciphersqlstudio

GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_key
JWT_SECRET=pick_a_random_string
```

### 3. Create the PostgreSQL database

```bash
createdb ciphersqlstudio
```

The app auto-creates schemas/tables when you attempt an assignment, so no manual SQL setup is needed.

### 4. Seed sample assignments

```bash
cd server && node src/scripts/seedAssignments.js
```

This inserts 5 sample assignments (Easy/Medium/Hard) into MongoDB.

### 5. Run the app

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in, get JWT |
| GET | `/api/auth/me` | Current user from token |
| GET | `/api/assignments` | List all assignments |
| GET | `/api/assignments/:id` | Assignment details + schema |
| POST | `/api/assignments/:id/execute` | Run SQL query |
| POST | `/api/assignments/:id/hint` | Get LLM hint |
| GET | `/api/health` | Health check |

## Query Security

The execution pipeline has multiple layers of protection:

1. Only `SELECT` and `WITH` (CTE) statements are allowed
2. Mutating keywords (`INSERT`, `UPDATE`, `DELETE`, `DROP`, etc.) are blocked
3. Multi-statement queries (semicolons) are rejected
4. Table access is restricted to the assignment's own tables
5. Queries run inside a read-only PostgreSQL transaction with a timeout
6. Results are capped at 200 rows

## SCSS Architecture

Mobile-first responsive design with 4 breakpoints:

| Breakpoint | Width | Target |
|-----------|-------|--------|
| `$bp-xs` | 320px | Small phones |
| `$bp-sm` | 641px | Large phones / small tablets |
| `$bp-md` | 1024px | Tablets / small laptops |
| `$bp-lg` | 1281px | Desktops |

SCSS features used:
- **Variables** (`_variables.scss`): all colors, fonts, spacing, breakpoints
- **Mixins** (`_mixins.scss`): `respond-up()` for breakpoints, `panel` for glassmorphism, `touch-target` for 44px min-hit areas
- **Nesting**: component scoping (`.panel { &__title { ... } }`)
- **Partials**: 6 separate files imported via `main.scss`
- **BEM naming**: `.assignment-card`, `.assignment-card__title`, `.assignment-card--active`

## LLM Hint Design

The hint system uses Google Gemini with strict prompt engineering:

- System prompt enforces "hint-only" behavior — no SQL code, no full solutions
- Output goes through `enforceHintOnly()` filter that strips code blocks and detects solution patterns
- Falls back to deterministic hints if the API is down or returns a solution
- Hints are capped at 3 bullet points to keep them concise

## Data-Flow Diagram

The assignment requires a hand-drawn diagram of the "Execute Query" flow. Here's the reference flow to draw:

```
User clicks "Execute Query"
        │
        ▼
  Frontend (App.jsx)
  - setExecuteLoading(true)
  - calls api.executeQuery(assignmentId, query)
        │
        ▼
  HTTP POST /api/assignments/:id/execute
  - body: { query }
  - headers: Authorization: Bearer <JWT>
        │
        ▼
  Express Router (assignmentRoutes.js)
  - validates assignmentId format
  - extracts userId from req (set by authMiddleware)
        │
        ▼
  assignmentService.executeAssignmentQuery()
  - fetches assignment from MongoDB
  - calls sqlGuards.normalizeSql(query) → validates SELECT-only
  - calls sqlGuards.ensureAllowedTableAccess() → checks tables
  - calls sandboxService.ensureAssignmentSchema() → creates PG schema if needed
        │
        ▼
  PostgreSQL (sandbox)
  - BEGIN READ ONLY; SET statement_timeout;
  - executes sanitized query within assignment's schema
  - ROLLBACK (read-only, no mutations)
        │
        ▼
  Response sent back
  - { columns, rows, rowCount, executionTimeMs }
  - or { error: "message" } on failure
        │
        ▼
  Frontend receives response
  - setResult({ columns, rows, ... })
  - setExecuteLoading(false)
  - Results table renders with column headers + row data
```

Draw this on paper labeling each step, then scan/photograph it for submission.
