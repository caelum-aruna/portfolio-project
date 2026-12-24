# Code Smells Catalog & Safe Refactoring Guide

Use this reference during **Refactoring (Mode B)** and **Code Reviews (Mode C)** to pinpoint maintainability issues and apply clean, behavior-preserving transformations.

---

## 1. Code Smells & Direct Remedies

### A. Bloaters
| Code Smell | Primary Symptoms | Refactoring Remedy |
| :--- | :--- | :--- |
| **Long Function** | >30–40 lines, mixes multiple levels of abstraction, relies on banner comments (`// Step 1`, `// Step 2`). | **Extract Function**: Turn each logical phase into a small, well-named function that makes the banner comment obsolete. |
| **God Class / Module** | Hundreds/thousands of lines handling unrelated responsibilities (`AppManagerHelperService`). | **Extract Module / Class**: Split along clear domain responsibilities (SRP). |
| **Long Parameter List** | Function accepts ≥ 4 parameters (`createOrder(userId, items, street, city, zip, coupon, isGift)`). | **Introduce Parameter Object**: Group cohesive arguments into a dedicated `struct`, `interface`, or `DTO`. |
| **Primitive Obsession** | Using raw strings, numbers, or positional arrays (`row[2]`) for domain concepts with invariants (money, email, date ranges, status codes). | Introduce `enum` / union types, named records, or small Value Objects (`Money`, `DateRange`) to centralize validation. |

### B. Readability & Control Flow Smells
| Code Smell | Primary Symptoms | Refactoring Remedy |
| :--- | :--- | :--- |
| **Deep Nesting (Arrow Code)** | `if` inside `for` inside `if` inside `try` (≥ 3–4 indentation levels). | **Replace Nested Conditional with Guard Clauses** and extract loop bodies into focused helper functions. |
| **Complex Boolean Condition** | `if ((user.age >= 18 && !user.isBanned) && (order.total > 100 || user.isVip))` | **Extract Explaining Variable / Predicate**: Assign condition to a descriptive boolean (`isEligibleForExpressCheckout`). |
| **Boolean Flag Argument** | `scheduleJob(task, true, false)` — call sites are opaque without reading the implementation. | Split into explicit functions or replace positional booleans with named options (`{ runImmediately: true }`). |
| **Magic Numbers & Strings** | `if (status === 3)` or `retryAfter(86400000)`. | **Replace Magic Literal with Symbolic Constant**: `OrderStatus.PAID`, `ONE_DAY_MS = 24 * 60 * 60 * 1000`. |
| **Vague / Cryptic Identifiers** | Variables like `d`, `arr2`, `info`, `temp`, `res`, or functions like `process()`, `handle()`. | **Rename Symbol**: Choose names that state *what data it holds* or *what outcome the action produces*. |

### C. Coupling & Change Preventers
| Code Smell | Primary Symptoms | Refactoring Remedy |
| :--- | :--- | :--- |
| **Shotgun Surgery** | Changing a single business rule requires making tiny edits across 6+ files (DRY violation). | Consolidate the duplicated domain rule into a single authoritative module/function. |
| **Divergent Change** | One file is constantly modified for unrelated reasons (DB query tweaks, pricing math, and JSON formatting all touch the same file). | Separate persistence, domain logic, and serialization layers (SRP). |
| **Feature Envy** | A function in Module A spends most of its lines inspecting fields and calling getters on Module B. | **Move Function**: Relocate the computation to Module B where the data lives. |

### D. Dispensables (Noise to Delete)
| Code Smell | Primary Symptoms | Refactoring Remedy |
| :--- | :--- | :--- |
| **Speculative Generality** | Abstract classes, hooks, unused type parameters, or config flags built "for future needs" with zero active callers (YAGNI violation). | **Inline Class / Function** and remove unused parameters. Simplify to today's actual requirements. |
| **Dead & Commented-Out Code** | Unreachable branches, unused imports/helpers, or commented-out legacy blocks. | Delete completely. Rely on Git history if old code ever needs inspection. |
| **Redundant / Slop Comments** | `// increment counter` above `counter++`, or `// fetch user` above `fetchUser()`. | Delete noise comments. Keep only comments explaining non-obvious *why* context or caveats. |

---

## 2. Safe Refactoring Protocol

Follow these guardrails whenever cleaning up working production code:

1. **Never Mix Large Refactorings with Behavior Changes:**
   * During pure refactoring, external inputs, outputs, side effects, and error contracts must remain 100% unchanged.
   * When adding a feature to messy code, apply the **Boy Scout Rule**: clean up the immediate function/area you touch first, then add the feature—do not rewrite unrelated modules outside the task scope.
2. **Start with Low-Risk, High-Clarity Wins:**
   * Flatten nested conditionals with guard clauses.
   * Replace magic literals with named constants.
   * Extract complex boolean conditions into named variables.
   * Delete dead code and obvious local duplication.
3. **Compose by Single Level of Abstraction (SLAP):**
   * Top-level orchestrator functions should read like an executive summary (`validateCart()` → `calculateTotals()` → `chargePayment()` → `sendReceipt()`), rather than mixing low-level string regexes on line 2 with raw database calls on line 8.
4. **Verify Continuously:**
   * Run the project's test suite, type-checker, and linter after changes to confirm zero regressions.

---

## 3. End-to-End Refactoring Example

### Before (Violates KISS, SRP, Naming, Magic Literals, Nesting)
```text
function proc(u, items, c) {
  let t = 0;
  if (u && items && items.length > 0) {
    for (let i = 0; i < items.length; i++) {
      if (items[i].q > 0) {
        t += items[i].p * items[i].q;
      }
    }
    if (c === "VIP10") {
      t = t - t * 0.1;
    } else if (c === "VIP20") {
      t = t - t * 0.2;
    }
    // apply 11% tax
    t = t + t * 0.11;
    return Math.round(t * 100) / 100;
  } else {
    return 0;
  }
}
```

### After (Guard Clauses, Intention-Revealing Names, SRP, Named Constants)
```text
const VAT_RATE = 0.11;
const COUPON_DISCOUNTS = {
  VIP10: 0.10,
  VIP20: 0.20,
};

function calculateOrderTotal(user, items, couponCode) {
  if (!user || !items || items.length === 0) {
    return 0;
  }

  const subtotal = calculateSubtotal(items);
  const discountedTotal = applyCouponDiscount(subtotal, couponCode);
  const totalWithTax = discountedTotal * (1 + VAT_RATE);

  return roundCurrency(totalWithTax);
}

function calculateSubtotal(items) {
  return items
    .filter((item) => item.quantity > 0)
    .reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function applyCouponDiscount(amount, couponCode) {
  const discountRate = COUPON_DISCOUNTS[couponCode] ?? 0;
  return amount * (1 - discountRate);
}

function roundCurrency(amount) {
  return Math.round(amount * 100) / 100;
}
```
