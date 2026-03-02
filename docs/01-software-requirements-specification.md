# Software Requirements Specification (SRS)

## 1. Purpose

CipherSQLStudio is a browser-based SQL practice platform where students attempt pre-configured assignments, execute read-only SQL queries, and receive hint-only guidance from an LLM.

## 2. Scope

- In Scope:
  - Assignment listing and assignment attempt UI
  - Query editor and real-time execution against PostgreSQL
  - Sample schema and sample row visibility
  - Hint generation via LLM with no full-solution output
  - Attempt persistence in MongoDB (optional if unavailable)
- Out of Scope:
  - Database/table creation by students
  - Admin assignment authoring UI
  - Grading engine / auto-scoring

## 3. Stakeholders

- Student: attempts SQL questions and requests hints
- Administrator: pre-loads assignment metadata and sample data in PostgreSQL
- Reviewer/Interviewer: validates architecture, UX, and data flow

## 4. Functional Requirements

### FR-1 Assignment Listing

- System shall display all assignments with `title`, `difficulty`, and `description`.
- System shall allow the user to select a specific assignment.

### FR-2 Assignment Attempt Workspace

- System shall display question text and requirements.
- System shall display allowed table schemas and sample rows.
- System shall provide a SQL editor for user input.
- System shall display query results or execution errors.

### FR-3 Query Execution

- System shall accept only single-statement read-only SQL (`SELECT` / `WITH`).
- System shall block mutating SQL commands.
- System shall restrict table access to assignment-specific `allowed_tables`.
- System shall execute query in PostgreSQL read-only transaction.

### FR-4 Hint Generation

- System shall provide a `Get Hint` action.
- System shall call LLM with assignment context and current user query.
- System shall return hint-only output (no full solution SQL).

### FR-5 Attempt Persistence (Optional)

- System should store query attempts in MongoDB with status and latency metrics.
- If MongoDB is unavailable, query execution shall continue without persistence failure.

## 5. Non-Functional Requirements

### NFR-1 Performance

- Query execution timeout: 5 seconds.
- Result cap: 200 rows.
- Sample preview cap: 5 rows per table.

### NFR-2 Security

- Enforce SQL sanitization and command restrictions.
- Do not expose secrets in frontend code.
- Restrict CORS to configured client origin.

### NFR-3 Usability

- Mobile-first responsive layout for breakpoints 320/641/1024/1281.
- Touch-friendly controls with minimum 44px targets.

### NFR-4 Maintainability

- Separation of concerns across routes/services/config/utils.
- SCSS partial architecture with variables/mixins/components.

## 6. Acceptance Criteria

- User can browse assignments and open an attempt screen.
- User can run valid SQL and see structured results.
- User gets readable errors for invalid SQL.
- User can request hints and receives non-solution guidance.
- App runs locally with documented setup and env variables.
