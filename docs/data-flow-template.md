# Data-Flow Diagram Template (Hand-Draw Requirement)

Your assignment specifically asks for a hand-drawn diagram. Use this file as the reference flow, then draw it by hand and include the photo/PDF in your submission.

## Required Flow

1. User opens assignment attempt page.
2. Frontend `GET /api/assignments/:id`.
3. Backend queries PostgreSQL for assignment metadata and allowed table schemas/sample rows.
4. Frontend stores assignment details in React state and renders question + sample data.
5. User writes SQL and clicks **Execute Query**.
6. Frontend `POST /api/assignments/:id/execute` with query payload.
7. Backend validates SQL (single statement, SELECT-only, allowed tables).
8. Backend executes query in PostgreSQL read-only transaction.
9. Backend stores attempt metadata in MongoDB (optional if connected).
10. Backend returns rows/columns/error.
11. Frontend updates results state and renders result table or error message.
12. User clicks **Get Hint**.
13. Frontend `POST /api/assignments/:id/hint`.
14. Backend composes prompt and calls LLM API.
15. Backend returns hint-only guidance (no solution SQL).
16. Frontend updates hint panel state.

## Optional Digital Diagram (for README only)

```mermaid
flowchart TD
  A["User opens assignment"] --> B["Frontend GET /api/assignments/:id"]
  B --> C["Backend loads assignment + schema/sample data from PostgreSQL"]
  C --> D["Frontend stores state and renders panels"]
  D --> E["User clicks Execute Query"]
  E --> F["Frontend POST /api/assignments/:id/execute"]
  F --> G["Backend validates SQL and table access"]
  G --> H["PostgreSQL read-only execution"]
  H --> I["MongoDB attempt log (if connected)"]
  H --> J["API response rows/error"]
  J --> K["Frontend updates Results panel state"]
  D --> L["User clicks Get Hint"]
  L --> M["Frontend POST /api/assignments/:id/hint"]
  M --> N["Backend calls LLM with hint-only prompt"]
  N --> O["Frontend updates Hint panel state"]
```
