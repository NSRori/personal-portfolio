# SPEC: Personal Website (v1)
Status: Draft

## 1. Goal
Provide prospective clients, recruiters, and visitors with a clear overview of Pranav (Navneet Skanda R), a summary of projects or topics explored, and direct ways to reach out or visit external profiles, backed by local static data.

## 2. Core Flows
- Flow 1 (Profile & Bio): When a visitor loads the site, the system shall display identity, summary, and background information sourced from local data.
- Flow 2 (Item Selection & Inspection): When a visitor selects a project or topic item, the system shall update the active selection from local data and display that item's details without requiring a page reload.
- Flow 3 (Contact & External Links): When a visitor activates a contact option or external link, the system shall open `mailto:` / external destinations safely in a new tab with `rel="noopener noreferrer"` or copy contact info with clear status feedback.
- Flow 4 (Empty & Missing Data): When local data has no items or an item omits optional fields, the system shall render fallback states without runtime errors or broken links.

## 3. Edge Cases & Security Boundaries
- Empty or malformed local data: Empty arrays or missing optional fields fall back safely to default/empty states rather than throwing runtime errors.
- URL & link safety: External links opening in a new tab enforce `rel="noopener noreferrer"`, and only safe schemes (`https:`, `mailto:`, or internal relative paths) are permitted (`javascript:` and untrusted schemes are rejected).
- Deterministic selection state: Selecting or rapidly switching items updates the active state predictably and handles out-of-bounds indices safely.

## 4. Explicit Non-Goals (Out of Scope for v1)
- Do NOT build a backend server, database, or CMS admin panel.
- Do NOT build user authentication, accounts, or comments.
- Do NOT build an interactive AI chatbot or server-processed contact form backend.
- Do NOT integrate the local 30-aesthetic UI library in v1.

## 5. Acceptance Criteria (Binary Pass/Fail)
- [ ] Visitor can view bio/identity content, select an item to inspect its details, and trigger contact/external actions using local static data.
- [ ] External links opening in a new tab include `rel="noopener noreferrer"` and disallow unsafe URL schemes.
- [ ] Empty item lists or missing optional fields render fallback states with zero uncaught console or runtime errors.
- [ ] `pnpm exec tsc --noEmit` and `pnpm lint` complete with zero errors.