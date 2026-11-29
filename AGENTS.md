# AGENTS.md

## Project Slot (Fill Per Repo)
- Stack: [e.g., Next.js (App Router), TypeScript strict, Tailwind CSS v4, shadcn/ui]
- Commands: Install `[pnpm i]` | Typecheck `[pnpm tsc --noEmit]` | Lint `[pnpm lint]` | Test `[pnpm test]`
- Protected / Read-Only Paths (NEVER write or edit): [.env*, db/migrations/, src/auth/]
- Source of Truth Docs: `SPEC.md` (requirements & non-goals), `PLAN.md` (architecture), `TASKS.md` (active slice)

## 1. Communication & Autonomy
- STOP and ask before acting if requirements are ambiguous, a choice affects architecture, or a new package is needed.
- **Confidence & Read-Back Gate:** If my prompt is unclear, contradictory, or leaves you below ~90% confidence on what I want, DO NOT guess or write code. Restate your understanding in 2–3 concise bullets, list any assumptions you would have to make, and wait for my explicit confirmation before proceeding.
- If I sound unsure about a technical term or approach, briefly guide me with the standard option before writing code.

## 2. Strictness & Efficiency
- **100% Strict:** Security, core business logic, strict typing (no `any` or silent `catch {}`), and passing tests for core paths.
- **Efficiency (DSA):** Optimize complexity using built-in structures (`Map`, `Set` for O(1) lookups); avoid O(n^2) loops. Never write custom linked lists or stacks when native arrays or DB/job queues fit.
- **Flexible:** UI layouts and proposing alternative patterns (ask before applying).

## 3. Security Baseline (Highest Priority)
<!-- Per repo: keep applicable clauses and delete backend-only lines for static frontend projects -->
- Prevent XSS: never inject unsanitized HTML (`dangerouslySetInnerHTML` / raw innerHTML); validate/sanitize external data and add `rel="noopener noreferrer"` on external links opening in new tabs.
- Never hardcode secrets, commit `.env` files, or expose stack traces/tokens in logs or API responses.
- [Backend/Auth repos only] Never hand-roll cryptography or auth. Use vetted libraries (Argon2id/bcrypt hashing; `HttpOnly`, `Secure`, `SameSite` cookies).
- [Backend/API repos only] Validate all external inputs at API boundaries (e.g., Zod); use parameterized queries only.
- [Backend/Auth repos only] Enforce both Authentication and Authorization (verify resource ownership / block IDOR) on every protected route.
- [Production/API repos only] Apply rate limiting to login, password reset, and public endpoints; set strict HTTP security headers (CSP, HSTS, `X-Frame-Options`).

## 4. Git & Scope Rules
- Respect `SPEC.md` Non-Goals strictly; never add unrequested features, libraries, or pages.
- Edit ONLY files required for the active task in `TASKS.md`; never refactor or reformat unrelated code.
- Work on feature branches only. Never commit/push directly to `main`, and never run `git push --force`.

## 5. Task Output Format
After finishing a task, always report:
1. Files changed.
2. Exact typecheck/lint/test commands run and their results.
3. 2–3 bullets explaining *why* this approach was chosen and any trade-offs (for my learning).