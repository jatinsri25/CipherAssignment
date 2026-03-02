# Security and Compliance

## 1. Threat Model (Core)

- SQL injection or unsafe execution attempts
- Unauthorized data access across tables
- Prompt leakage causing full-solution output
- Secret exposure in frontend or repository

## 2. Implemented Controls

### 2.1 SQL Execution Controls

- Single statement only
- `SELECT` / `WITH` only
- Mutating keywords blocked
- Assignment-scoped allowed table enforcement
- PostgreSQL read-only transaction and statement timeout
- Result truncation for safety/performance

### 2.2 API and Runtime Controls

- JSON payload size cap
- CORS bound to configured client origin
- Structured error responses without stack exposure

### 2.3 AI Safety Controls

- Strict tutor prompt for hint-only output
- Post-generation filtering for solution-like output
- Deterministic fallback hints on model failure

### 2.4 Secrets Management

- `.env.example` for safe templates
- Runtime secrets from `.env`
- `.env` ignored in VCS

## 3. Compliance Checklist for Submission

- [ ] No credentials committed
- [ ] Query sandbox enforces read-only behavior
- [ ] LLM responses never include final SQL solutions
- [ ] Hand-drawn data-flow diagram included in submission
- [ ] Setup instructions reproducible on clean machine
