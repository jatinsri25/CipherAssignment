# AI Hint Architecture

## 1. Design Goal

Provide high-quality hints that improve student reasoning without revealing full SQL solutions.

## 2. Non-Negotiable Constraints

- Never return complete SQL solutions.
- Never return clause-by-clause final query templates.
- Keep hints concise and actionable.

## 3. Pipeline

```mermaid
flowchart TD
  A["Input: assignment + student query"] --> B["Context Builder"]
  B --> C["Prompt Policy Layer"]
  C --> D["LLM Generation"]
  D --> E["Output Safety Filter"]
  E --> F["Hint Response"]
  D --> G["LLM Failure"]
  G --> H["Deterministic Fallback Hint"]
  H --> F
```

## 4. Prompting Strategy

### 4.1 System Prompt Rules

- Role: SQL tutor
- Output type: hints only
- No final query
- No code block output
- Short, practical guidance

### 4.2 User Prompt Inputs

- Assignment question
- Assignment requirements
- Table schema summary
- Student draft query

### 4.3 Response Shape

- Exactly 3 bullet hints
- Plain text only

## 5. Safety and Guardrails

### 5.1 Pre-Generation Guardrails

- User query passed as plain text context only.
- No tool execution based on LLM output.

### 5.2 Post-Generation Guardrails

- Strip code blocks.
- Reject content that looks like full SQL solution.
- Normalize to max three hints.
- Fallback to deterministic hint set if validation fails.

## 6. Quality Metrics

- Hint usefulness score (manual rubric)
- Hint leakage incidents (target: zero)
- Hint response latency
- Fallback rate

## 7. Future Hardening

- Add model-side JSON schema output validation.
- Add semantic solution-leak classifier.
- Add assignment difficulty-aware hint depth.
