# UI Design System

## 1. UX Objectives

- Keep learning flow linear: choose assignment -> inspect data -> write SQL -> execute -> iterate.
- Preserve context visibility: question, data, editor, and output should be quickly accessible.
- Support mobile-first usability with touch-safe controls.

## 2. Information Architecture

- Header: product identity and purpose
- Assignment List panel
- Workspace panels:
  - Question
  - Sample Data
  - SQL Editor
  - Results
  - LLM Hint

## 3. Visual Language

- Typography:
  - Sans: IBM Plex Sans
  - Mono: IBM Plex Mono
- Style direction:
  - Clean technical surfaces
  - Subtle gradient atmospheric background
  - High-contrast headers and result tables

## 4. Responsive Breakpoints

- `320px`: single-column mobile layout
- `641px`: larger mobile/small tablet enhancements
- `1024px`: two-column workspace with full-width editor/results/hints
- `1281px`: denser assignment card grid

## 5. Component Guidelines

### 5.1 Cards and Panels

- Rounded corners, soft shadow, clear border hierarchy.
- Active assignment card must have stronger state contrast.

### 5.2 Buttons

- Minimum 44px touch target.
- Distinct primary (`Execute`) and secondary (`Get Hint`) actions.

### 5.3 Tables

- Horizontal scroll on small screens.
- Monospace cell text for readability.
- Sticky-like visual header style via contrasting background.

### 5.4 Editor

- Monaco SQL mode with line numbers.
- Minimap disabled for focus on mobile.

## 6. Accessibility Baseline

- Keyboard navigable controls.
- Focus-visible outlines.
- Semantic heading order.
- Error text with high contrast.

## 7. Motion

- Subtle enter animation for cards/panels.
- No excessive decorative motion.
- Motion must not block task completion.
