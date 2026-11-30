# CHECKLIST.md — Pre-Launch & Production Audit

> **Agent Instructions:** Before marking a site ready for deployment, audit the codebase against every item below. Report each item as **PASS** (with exact file/command proof), **FAIL** (with fix needed), or **N/A** (only when the feature does not exist, e.g., no database or auth). Never rubber-stamp without checking.

---

## Phase A: Lock During Planning (`SPEC.md` / `PLAN.md`)
*Do not leave these until the end—retrofitting them causes rewrites.*

- [ ] **Auth & Authorization Boundaries:** Every protected route checks both session (AuthN) and resource ownership (AuthZ / anti-IDOR). *(N/A if static site)*
- [ ] **Rate Limits & Spend Caps:** Public forms, login routes, and paid APIs (email/LLM/SMS) have rate limiting and hard billing caps planned.
- [ ] **Data & Rendering Strategy:** Public SEO pages use SSR/SSG (not heavy client-only rendering); DB tables have indexes on filtered/sorted columns and connection pooling configured. *(DB N/A if local files only)*
- [ ] **Legal & Privacy Scope:** Privacy Policy / Terms included if collecting emails, forms, analytics, or user accounts.

---

## Phase B: Build While Coding (Per Task)
*Enforce these inside each feature commit rather than fixing them in bulk later.*

- [ ] **Defensive UI States:** Every async view has a loading skeleton, empty state, and error state. Forms preserve user input and show inline field errors on failure.
- [ ] **Crash Protection:** React Error Boundaries (or framework error handlers) catch runtime crashes so users never see a blank white screen.
- [ ] **Mobile Responsiveness:** Tested at mobile (`375px`), tablet, and desktop widths with zero horizontal scroll or overlapping elements.
- [ ] **Accessibility (a11y):** Meaningful `alt` text on images, `aria-label` on icon-only buttons, logical heading order (`h1` -> `h2` -> `h3`), and working keyboard focus/Tab navigation.
- [ ] **Input Validation & Secrets:** All API/form inputs validated server-side (e.g., Zod); zero secrets or admin keys (`service_role`, private API keys) exposed in client code or Git history.
- [ ] **Code Hygiene:** No single file bloated past ~500 lines; no unused packages, leftover `console.log`/debug flags, or silent `catch {}` blocks.

---

## Phase C: Finalize Before Launch (Pre-Deploy Audit)
*Run this gate once core features are complete.*

### Error Pages & Routing
- [ ] **Real 404 & 500 Pages:** Custom Not Found and Server Error pages exist, link back home, and return real HTTP `404` / `500` status codes (not `200 OK` soft 404s).

### SEO & Social Previews
- [ ] **Unique Meta Tags:** Every route has a distinct `<title>` and `<meta name="description">`.
- [ ] **Open Graph (OG) Cards:** `og:title`, `og:description`, and a `1200x630` `og:image` configured and tested so shared links on LinkedIn, X, and Discord render cleanly.
- [ ] **Favicon & Crawlers:** Custom favicon set (no template defaults or `/favicon.ico` 404s), plus valid `robots.txt` and `sitemap.xml`.

### Performance & Assets
- [ ] **Media & Font Optimization:** Images compressed and served via modern formats (`WebP`/`AVIF`) with explicit dimensions to prevent layout shift (CLS); fonts self-hosted or preloaded.
- [ ] **Lighthouse Check:** Mobile Performance, Accessibility, Best Practices, and SEO scores verified without major regressions.

### Security & Ops
- [ ] **Security Headers:** CSP, HSTS, `X-Frame-Options`, and `X-Content-Type-Options` configured.
- [ ] **Automated Scans:** `pnpm audit` (zero high/critical vulns) and static checks (`tsc --noEmit`, lint, tests, Semgrep/OWASP ZAP if applicable) pass cleanly.
- [ ] **Manual Smoke Test:** Direct API/form curl tests confirm invalid payloads are rejected, rate limits trigger `429`, and unauthorized requests return `401`/`403`. *(N/A if zero backend/forms)*
- [ ] **Production Config:** Separate prod vs. preview env vars, HTTPS + `www`/apex redirects configured, basic error logging enabled, and `README.md` documents local setup.