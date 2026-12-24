# Deep Dive: Clean Code Principles & Pragmatic SOLID

Use this reference to apply **KISS, YAGNI, DRY, SOLID, Law of Demeter, and Immutability** pragmatically without falling into over-engineering traps.

---

## 1. KISS (Keep It Simple, Stupid)

Accidental complexity is the primary source of defects. Every extra branch, state mutation, and layer of indirection creates hiding places for bugs.

### Common KISS Violations
* Nested ternary expressions or extreme functional chaining that cannot be inspected step-by-step in a debugger.
* Heavyweight design patterns (e.g., *AbstractFactoryStrategyBuilder*) where a pure function or plain lookup map suffices.

### Example: Flattening Arrow Code with Guard Clauses

**Bad (High cognitive load, deep nesting):**
```text
function getSubscriptionDiscount(user) {
  if (user != null) {
    if (user.isActive) {
      if (user.plan == "ANNUAL") {
        if (user.tenureYears >= 2) {
          return 0.25;
        } else {
          return 0.15;
        }
      } else {
        return 0.0;
      }
    } else {
      throw Error("Inactive user");
    }
  } else {
    throw Error("User required");
  }
}
```

**Clean (Linear control flow, guard clauses, named constants):**
```text
const LOYALTY_TENURE_YEARS = 2;
const LOYAL_ANNUAL_DISCOUNT = 0.25;
const STANDARD_ANNUAL_DISCOUNT = 0.15;

function getSubscriptionDiscount(user) {
  if (user == null) throw Error("User required");
  if (!user.isActive) throw Error("Inactive user");
  if (user.plan != "ANNUAL") return 0.0;

  return user.tenureYears >= LOYALTY_TENURE_YEARS
    ? LOYAL_ANNUAL_DISCOUNT
    : STANDARD_ANNUAL_DISCOUNT;
}
```

---

## 2. YAGNI (You Aren't Gonna Need It)

The cost of speculative code is not just writing it today—it is **carrying, reading, testing, and working around it every single day** for a future that rarely arrives as predicted.

### Pragmatic YAGNI Rules
* **Do not create single-implementation interfaces** unless strictly required at an architectural boundary (e.g., mocking external I/O in tests or an active multi-provider boundary).
* **Do not generalize prematurely:** If today's requirement is CSV export, write a clean `exportToCsv(rows)`. Do not build a `UniversalReportExportEngine` with pluggable XML/PDF adapters that nobody asked for.
* **Easy to change > Pre-built for everything:** Small, cohesive, decoupled functions are far easier to extend when a real second requirement arrives than untangling a speculative framework built on wrong assumptions.

---

## 3. Pragmatic DRY (Don't Repeat Yourself) vs. AHA (Avoid Hasty Abstractions)

> *"Every piece of knowledge must have a single, unambiguous, authoritative representation within a system."* — The Pragmatic Programmer

### When you MUST apply DRY (True Duplication)
* The exact same business rule (e.g., tax calculation + currency rounding, document ID validation, discount eligibility) is copy-pasted across multiple modules. When the business rule changes, every copy must change in lockstep or a bug occurs.

### When you MUST NOT apply DRY (Incidental Duplication)
* Two code blocks happen to look structurally similar today, but represent **distinct domain concepts** that will evolve independently (e.g., *Customer Signup Form Validation* vs. *Internal Employee Onboarding Validation*).
* Forcing both into `validatePersonForm(data, isEmployee, skipTaxCheck, allowEmptyPhone)` creates a fragile, tightly coupled **Wrong Abstraction**.

### Signs a Shared Abstraction Has Gone Bad
1. Growing list of boolean flags or optional callback parameters.
2. Conditional branches inside the helper checking caller identity (`if (mode === 'checkout')`).
3. Modifying the helper for Feature A repeatedly causes regressions in Feature B.
   * **Fix:** Inline the over-abstracted helper back into each caller, delete dead branches, and extract only truly universal, pure low-level utilities.

---

## 4. Pragmatic SOLID (Applicable to OOP, Functional, and Modular Code)

### S — Single Responsibility Principle (SRP)
> *A module, class, or function should have one, and only one, reason to change (one actor or domain concern).*
* **Violation symptom:** One handler parses raw HTTP input, validates business rules, computes pricing, executes raw SQL queries, and dispatches an SMTP email.
* **Application:** Separate **Transport / I/O** (HTTP, CLI, DB queries), **Pure Domain Logic** (deterministic rules easily unit-tested without mocks), and **Presentation / Serialization**.

### O — Open/Closed Principle (OCP)
> *Open for extension, closed for repeated modification of stable core flows.*
* **Violation symptom:** A giant `switch` or `if/else if` chain scattered across 5 files that must be edited every time a new payment provider or notification channel is added.
* **Pragmatic application:** Use a strategy map/dictionary or polymorphism *once* extension is a proven axis of change. (Note: If there are only 2–3 fixed domain states, a direct exhaustive `switch` is simpler and obeys KISS).

### L — Liskov Substitution Principle (LSP)
> *Implementations or subtypes must honor the behavioral contract of their base type/interface without surprising callers.*
* **Violation symptom:** A subtype throws `NotImplementedError`, silently no-ops a required method, or weakens return guarantees.
* **Application:** Favor **Composition over Inheritance**. Avoid deep class hierarchies.

### I — Interface Segregation Principle (ISP)
> *Callers should not be forced to depend on properties or methods they do not use.*
* **Violation symptom:** A helper only needs `{ email, displayName }`, yet demands a 40-field `FullUserDatabaseRecord` (making testing painful); or a read-only consumer is forced to depend on a `Repository` interface with destructive write methods.
* **Application:** Accept narrow inputs and define focused, minimal contracts.

### D — Dependency Inversion Principle (DIP)
> *High-level business policy should not hardcode low-level infrastructure details.*
* **Violation symptom:** Core pricing or workflow logic directly instantiates third-party SDK clients (Stripe, AWS, SQL drivers) mid-calculation, making offline unit testing impossible.
* **Application:** Pass external capabilities via constructor/function arguments (*Dependency Injection*), or use the **Functional Core, Imperative Shell** pattern (fetch data at the outer shell, run pure domain logic, persist results at the outer shell).

---

## 5. Supporting Principles for High Readability

### Law of Demeter (Principle of Least Knowledge)
* Avoid "train wrecks" such as `order.getCustomer().getProfile().getBillingAddress().getZipCode()`.
* Deep property chains couple the caller to 4 internal schemas and invite null-reference bugs.
* Expose meaningful domain operations at the immediate boundary (`order.getBillingZipCode()`) or pass only the specific value needed.

### Immutability & Minimizing Shared Mutable State
* Default to immutable bindings (`const`, `final`, `val`, `readonly`).
* Avoid mutating input arguments in place unless mutation is explicitly the function's documented contract. Prefer returning new values so data flow remains predictable.

### Principle of Least Astonishment (POLA)
* Every function or component must behave **exactly** as its name and signature imply—nothing hidden.
* A function named `getUserById(id)` must **never** silently mutate `lastLoginAt` in the database or trigger side-effect webhooks. If side effects occur, name the operation honestly (`authenticateAndRecordLogin()`).
