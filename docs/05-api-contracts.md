# API Contracts

Base URL: `/api`

## 1. Health

### `GET /health`

Response:

```json
{
  "ok": true,
  "postgres": "up",
  "mongo": "up"
}
```

## 2. List Assignments

### `GET /assignments`

Response:

```json
{
  "assignments": [
    {
      "id": 1,
      "slug": "city-order-summary",
      "title": "City Order Summary",
      "description": "Aggregate completed order totals by city.",
      "difficulty": "Easy"
    }
  ]
}
```

## 3. Assignment Details

### `GET /assignments/:id`

Response:

```json
{
  "assignment": {
    "id": 1,
    "title": "City Order Summary",
    "question": "Return each city with total completed revenue and order count.",
    "requirements": ["Only include completed orders"],
    "allowedTables": ["customers", "orders"],
    "starterQuery": "SELECT ...",
    "tableSchemas": [
      {
        "tableName": "customers",
        "columns": [
          { "columnName": "customer_id", "dataType": "integer" }
        ]
      }
    ],
    "sampleData": {
      "customers": [{ "customer_id": 1, "full_name": "Aarav Shah" }]
    }
  }
}
```

## 4. Execute Query

### `POST /assignments/:id/execute`

Body:

```json
{
  "query": "SELECT * FROM customers"
}
```

Success Response:

```json
{
  "columns": ["customer_id", "full_name"],
  "rows": [{ "customer_id": 1, "full_name": "Aarav Shah" }],
  "rowCount": 1,
  "truncated": false,
  "executionTimeMs": 18
}
```

Error Response:

```json
{
  "message": "Only SELECT queries are allowed for assignments."
}
```

## 5. Get Hint

### `POST /assignments/:id/hint`

Body:

```json
{
  "query": "SELECT city FROM customers"
}
```

Response:

```json
{
  "hint": "- Start by mapping requirements to SQL clauses.\n- Verify your join key before grouping.\n- Add ORDER BY only after aggregates are correct."
}
```

## 6. HTTP Status Codes

- `200` success
- `400` validation/query errors
- `404` missing routes/resources
- `500` unexpected server errors
