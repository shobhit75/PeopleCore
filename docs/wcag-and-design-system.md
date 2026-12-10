# Frontend Accessibility and Design-System Standard

Target: WCAG 2.2 AA for employee, manager, HR and payroll workflows.

## Interaction requirements
- All actions work by keyboard; focus order follows the visual order and focus is visible.
- Use semantic landmarks, headings, buttons, links, tables and form controls.
- Every input has a programmatic label; errors are associated with the field and announced.
- Dialogs trap focus, expose a title, close predictably and return focus to the opener.
- Status is not conveyed by color alone. Provide text/icon/accessible name.
- Support zoom/reflow, reduced motion and contrast checks.
- Avoid auto-refresh that unexpectedly moves focus or destroys typed data.

## Design-system tokens
Define shared semantic tokens for surface, text, muted text, border, focus, success, warning, danger, spacing, radius and typography. Components consume semantic tokens rather than hard-coded colors. Document component states: default, hover, focus, disabled, loading, error and empty.

## Optimistic updates
Optimistic state must be reversible. Snapshot prior state, apply a pending state, reconcile with the server response, and restore the exact snapshot on failure. Never present a payroll approval as final before server confirmation.

## Verification
Run automated axe checks on key routes and manual keyboard/screen-reader checks for employee self-service, leave request/approval, attendance correction, payroll review and payslip access. Store screenshots and test output with each assessment evidence bundle.