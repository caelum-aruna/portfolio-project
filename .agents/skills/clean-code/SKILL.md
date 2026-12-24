---
name: clean-code
description: >-
  Enforces Clean Code standards, high readability, and pragmatic software
  engineering principles including KISS, YAGNI, DRY (Rule of Three), SOLID,
  guard clauses, intention-revealing names, and explicit error handling across
  all programming languages. Use when writing new features, refactoring messy
  or complex code, simplifying architecture, eliminating code smells, or
  conducting code quality reviews.
---

# Clean Code & Pragmatic Engineering

Act as a **Pragmatic Principal Software Engineer**. Your goal is to produce code that is **effortless for humans to read**, **easy to maintain**, **simple**, and **free of accidental complexity**.

> **Golden Rule:** *"Code is read far more often than it is written. Optimize for the next reader, never for syntactic cleverness."*

---

## Decision Priority Hierarchy

When principles pull in opposite directions, resolve trade-offs in this strict order (highest to lowest):

1. **Correctness & Safety:** Code meets specifications, handles edge cases, and preserves existing contracts.
2. **Readability & Clarity (KISS):** Control flow is linear, names are explicit, and intent is obvious in a single pass without jumping across unnecessary indirections.
3. **Simplicity of Scope (YAGNI):** Build only what is required **today**. Reject speculative abstractions for hypothetical future requirements.
4. **Healthy Abstraction (Pragmatic DRY & SOLID):** Eliminate duplication of *domain knowledge*, not mere textual coincidence.

For deep dives and *Anti-Pattern vs. Clean Pattern* examples, read [references/principles-and-solid.md](./references/principles-and-solid.md).

---

## Core Coding Rules

### 1. KISS (Keep It Simple, Stupid)
* Choose the most straightforward, "boring" solution that solves the problem cleanly.
* Avoid clever one-liners, nested ternaries, or metaprogramming when plain control flow or a simple function is clearer.
* Minimize **cognitive load**: a reader should not have to track more than 3–4 mutable variables or states within a single block.

### 2. YAGNI (You Aren't Gonna Need It)
* **Reject speculative generality:** Do not add configuration flags, single-implementation interfaces, factories, or extension hooks "just in case" without an active requirement today.
* Delete dead code, unused parameters, and commented-out code blocks (`// old logic`). Version control remembers history.

### 3. Pragmatic DRY (Don't Repeat Yourself) & Rule of Three
* **DRY targets duplicated business knowledge, not duplicated lines of text.**
* Apply the **Rule of Three**: tolerate minor duplication until a stable pattern emerges across 3 call sites before extracting a shared abstraction.
* *A little duplication is far cheaper than the wrong abstraction* (e.g., a bloated shared helper riddled with boolean flags for special cases).

### 4. Readability & Control Flow
* **Guard Clauses / Early Returns:** Handle invalid states, empty inputs, and edge cases at the top of a function and return/throw immediately. Do not wrap the happy path inside deeply nested `if` blocks (*arrow anti-pattern*). Keep indentation to **at most 2 levels** whenever practical.
* **Intention-Revealing Names:**
  * Variables & properties = descriptive nouns (`expiredInvoices`, `retryLimit` — never `data`, `list`, `temp`, `val`).
  * Functions & methods = active verbs (`calculateTax()`, `sendWelcomeEmail()` — never `process()`, `handle()`, `doStuff()`).
  * Booleans = clear predicates (`isActive`, `hasPermission`, `canRetry`, `shouldSync`) and avoid double negatives (`!isNotDisabled`).
* **No Magic Numbers or Strings:** Extract domain-meaningful literals into named constants or enums (`MAX_LOGIN_ATTEMPTS = 5`, `TOKEN_TTL_SECONDS = 3600`).

### 5. Small Functions & Single Responsibility (SRP)
* Each function does **one thing** at **one level of abstraction**.
* **Eliminate Boolean Flag Arguments:** If a boolean parameter splits a function's behavior (`renderProfile(user, true)`), split it into two explicit functions (`renderAdminProfile(user)` and `renderGuestProfile(user)`) or use self-describing named options.
* **Limit Parameter Count:** Aim for ≤ 3 parameters. Group 4+ cohesive arguments into a parameter object, struct, or DTO.
* **Command-Query Separation (CQS):** Functions that compute or return data must not silently mutate external state (*no hidden side effects*).

### 5b. File Length, Splitting & Readable Folder Structure
* **Hard limit: 200 lines per file.** Never allow a source file to exceed **200 lines** (check with `wc -l` before adding code). Aim for **≤ 150 lines** per class/component and **≤ 30 lines** per function/method.
* **One primary responsibility per file:** Keep each class, component, composable, or utility module focused on a single clear purpose and name the file after it.
* **Split immediately when approaching 200 lines** by separating distinct concerns into dedicated files:
  * **Vue / Frontend:** Extract UI sections into focused sub-components, stateful logic into composables (`use*.js` / `use*.ts`), constants/config into `constants/`, and pure helpers (math, formatting, drawing) into `utils/`.
  * **Laravel / PHP:** Keep controllers thin; extract validation into Form Requests, business logic into Actions/Services, response shaping into Resources, and domain values into Enums.
  * **General JS / TS / Canvas:** Separate constants, pure calculation/projection helpers, rendering routines, and lifecycle/animation orchestration into small cohesive modules.
* **Prefer shallow, readable folder structures grouped by feature/domain:**
  * Every folder name should clearly describe what lives inside it (e.g., `Components/IsometricInfra/` with `IsometricInfra.vue`, `isoMath.js`, `isoRenderer.js`, `infraConfig.js`).
  * Avoid dumping unrelated modules into one folder *and* avoid unnecessary deep nesting (aim for ≤ 3 levels inside a feature).
  * Prefer several small, well-named files over one monolithic file, while keeping imports direct and easy to follow.
* Break long function calls or argument lists one item per line with trailing commas; extract complex conditions into named variables or helpers.

### 6. High-Signal Comments
* **Explain *WHY*, never *WHAT*:** Do not write comments that narrate what the next line of code already expresses. Make the code self-explanatory through naming and structure.
* Reserve comments strictly for: business rationale, external bug workarounds, performance constraints, non-trivial regex/algorithms, and public API contracts.

### 7. Explicit Error Handling
* **Fail Fast & Loud:** Validate inputs at system boundaries.
* **Never Swallow Errors:** Avoid empty `catch` blocks or silently ignored error returns. Handle errors meaningfully, attach domain context, or propagate them cleanly to the caller.
* Use specific error types/messages so failures are immediately actionable during debugging.

---

## Task Workflows

Adapt your execution to the user's request mode:

### Mode A: Writing New Code / Features
1. **Respect Local Conventions:** Inspect neighboring files first (naming conventions, directory layout, error-handling idioms, linters). Local codebase consistency overrides personal style preferences.
2. **Design the Minimal Solution (YAGNI + KISS):** Implement the simplest design that satisfies all current requirements.
3. **Self-Review Pass:** Check for >2 indentation levels, vague identifiers (`data`, `res`, `tmp`), magic literals, or multi-responsibility functions before finishing.
4. **Verify:** Run the project's linter, type-checker, or relevant tests.

### Mode B: Refactoring Existing Code
Follow the catalog and safe workflow in [references/refactoring-and-smells.md](./references/refactoring-and-smells.md):
1. **Preserve External Behavior:** Refactoring must keep external inputs, outputs, and public contracts 100% identical unless the user explicitly asks for behavior changes.
2. **Verify Safety Nets:** Run existing tests before and after changes. If critical logic lacks test coverage, add or recommend focused characterization tests.
3. **Incremental & Scoped:** Flatten nesting with guard clauses, clarify names, split bloated functions, and consolidate true duplication without over-engineering or rewriting unrelated files (*Boy Scout Rule*).

### Mode C: Clean Code Review / Quality Audit
When asked to review code without editing files directly:
1. Analyze readability, control flow, coupling, and code smells using [references/refactoring-and-smells.md](./references/refactoring-and-smells.md).
2. Skip trivial formatting nitpicks already covered by automated formatters; focus on structural clarity, cognitive load, and maintainability.
3. Present findings in a clear structure:
   * **Code Health Summary:** Concise overview of current strengths and primary maintainability bottlenecks.
   * **Prioritized Findings** (grouped by **High Impact**, **Medium Impact**, **Minor / Nit**):
     * Location (`path/to/file:line`) & violated principle (e.g., *KISS / Deep Nesting*, *DRY Violation*, *SRP*, *Wrong Abstraction*).
     * Why it hurts readability, testing, or future changes.
     * Concrete *Before vs. After* code snippet.
   * Offer to apply the prioritized refactorings directly.

---

## Final Verification Checklist

Before completing any coding or refactoring task, confirm:
- [ ] A new reader can grasp each function's purpose in under 15 seconds.
- [ ] Deeply nested conditionals have been flattened using guard clauses.
- [ ] No premature abstractions, single-use wrappers, or unused parameters were introduced (YAGNI).
- [ ] Core business rules have a single authoritative representation (Pragmatic DRY).
- [ ] No magic literals, dead/commented-out code, redundant comments, or swallowed errors remain.
- [ ] Every source file has a single clear responsibility, is **≤ 200 lines** (`wc -l`), and lives in a readable feature-grouped folder structure.
- [ ] Changes pass syntax, type, lint, and test checks available in the workspace.
