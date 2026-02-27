# Project: TREO IQ – Backend

TREO IQ is a decision intelligence platform for healthcare payer CFOs to model payment policy scenarios, simulate claims, and detect payment leakage.[file:1]

This file tells Claude Code how to work in this repo. Keep it short, stable, and project-wide. Use AGENTS.md / agent files for agent-specific behavior.[web:18][web:25]

---

## Tech Stack & Structure

- Language: Python 3.11.[file:1]
- Framework: FastAPI for async REST APIs.[file:1]
- Core layers:
  - API layer: FastAPI routers, Pydantic models, auth middleware.
  - Application layer: services / orchestrators per module (ingestion, eligibility, simulation, leakage, reporting).[file:1]
  - Domain layer: engines (EnrollmentEngine, BenefitCalculationEngine, ProviderNetworkResolver, SimulationEngine, LeakageDetector, ReportingEngine).[file:1]
  - Data access layer: repositories / DAOs over PostgreSQL (prefer SQLAlchemy-style patterns over raw SQL inside handlers).[file:1]
- Data stores:
  - PostgreSQL 15 as primary DB (claims, enrollment, providers, benefit plans, fee schedules, accumulators, scenarios, simulation results, leakage anomalies, audit log).[file:1]
  - Redis 7 for caching and background job coordination.[file:1]
  - S3/Blob for raw file uploads and exports.[file:1]
  - Time-series DB (e.g., TimescaleDB) for metrics / observability.[file:1]

If you need context, prefer reading the Backend TDD file and existing code over guessing:[file:1]

- `TREO_IQ_Backend_TDD.md`

---

## How to Work in This Repo

### General rules

- Respect the Backend TDD as the source of truth for architecture, data models, and modules.[file:1]
- Prefer small, incremental changes with clear diffs over large, sweeping refactors.
- Always add or update tests when you change domain logic (benefit calc, accumulators, simulation, leakage detection).[file:1]
- Ask for clarification if requirements or edge cases are ambiguous rather than inventing business rules.

### Code style

- Use type hints everywhere, and dataclasses for pure data containers when appropriate.[file:1]
- Use Pydantic models for API request/response types.
- Keep API handlers thin: they should orchestrate services, not contain heavy business logic.
- Follow a clean layering:
  - Routers → services → domain engines → repositories.
- Avoid duplicating business rules in multiple places; centralize core rules in the domain engines defined in the TDD.[file:1]

---

## Domain Overview (High-Level)

Claude should keep these concepts in mind but fetch specifics from the TDD or code instead of memorizing everything.[file:1]

- Data ingestion & validation:
  - Ingests EDI 837/835/834, CSV, Excel, JSON exports into normalized tables.[file:1]
  - Computes per-record data quality scores and exposes job-based async APIs (upload → validate → commit → status).[file:1]
- Enrollment & eligibility:
  - Determines active enrollment and benefit plan at date of service, handles retro changes and coverage gaps.[file:1]
- Benefit calculation:
  - Computes allowed amount, deductible, coinsurance, copays, OOP max, and plan payment with accumulator logic (member and family).[file:1]
- Provider network & rate resolution:
  - Determines network status (INN/PRF/OON), applicable fee schedule, and rate structure priority.[file:1]
- Claims simulation:
  - Clones environment, applies scenario parameters, re-adjudicates claims at scale (target: ~1M claims in ~2 minutes), and stores deltas.[file:1]
- Payment leakage detection:
  - Compares actual payments vs simulated “correct” payments, flags discrepancies, persists anomalies and statuses.[file:1]
- Reporting & analytics:
  - Provides summarized and detailed reports for scenarios, leakage, and data quality.[file:1]

When unsure which module to touch, ask “which engine or layer does this belong to?” before editing.

---

## Performance & Scalability Expectations

- Simulation performance target:
  - 1M claims in ~2 minutes with ~95% accuracy vs actual adjudication outcomes.[file:1]
- Scale:
  - 100K–5M claims/year; 10K–500K members.[file:1]
- Strategies (when optimizing):
  - Use parallel workers (Celery or similar) for simulation and leakage detection.[file:1]
  - Prefer batch / bulk DB operations over row-by-row updates.[file:1]
  - Preload reference data (benefit plans, fee schedules, provider contracts) into memory for hot paths.[file:1]
  - Use indexes and tuned queries to keep core DB operations under ~500 ms p95.[file:1]

Do not micro-optimize prematurely; instead, keep the architecture amenable to these patterns.

---

## Security, Compliance, and Multitenancy

- Treat this as a HIPAA-adjacent system:
  - No logging PHI (full member details, claim text) in plaintext.
  - Do not introduce new logs containing PHI without explicit redaction strategies.[file:1]
- AuthN/AuthZ:
  - OAuth 2.0 / OIDC with JWT; short-lived access tokens, refresh tokens.[file:1]
  - RBAC roles: Admin, CFO, Analyst, ReadOnly; enforce both at API and data layers.[file:1]
- Multitenancy:
  - Customer isolation is critical. Use `customer_id` scoping and/or row-level security.[file:1]
- Audit:
  - Maintain audit logs for sensitive actions (login, view report, run scenario, export).[file:1]

If a change might impact isolation, PHI exposure, or auditability, call it out explicitly.

---

## Testing & Tooling

- Tests:
  - Use pytest.
  - Prioritize:
    - Benefit calculation engine (deductibles, coinsurance, OOP logic).[file:1]
    - Provider network & rate resolution.[file:1]
    - Simulation engine and scenario cloning.[file:1]
    - Leakage detection algorithms.[file:1]
- When making changes:
  - Prefer adding focused unit tests in the relevant engine’s test module.
  - Add integration tests for full adjudication flows where necessary.[file:1]

- Observability:
  - Emit metrics for API latency, job durations, DB query performance, error rates, and failed simulations.[file:1]

---

## How to Interact With the User

- Assume the user is the architect/CTO with strong domain and technical expertise.
- Be explicit about trade-offs (e.g., complexity vs performance, flexibility vs simplicity).
- When proposing a change:
  - Show concrete diffs or file-level edits.
  - Mention any assumptions about business rules or edge cases.
- If the TDD and existing code disagree, highlight the discrepancy and propose how to reconcile it.[file:1]

---

## Things NOT to Do

- Do not invent business rules for benefit design, network logic, or leakage patterns that are not in the TDD or explicitly requested.[file:1]
- Do not introduce new external services or heavy dependencies without a clear justification and a simple alternative.
- Do not silently change core data models (claims/enrollment/benefit/provider/fee schedule) without pointing out migration implications.[file:1]
- Do not add long, speculative documentation into this file—keep this concise and project-wide.[web:25]
