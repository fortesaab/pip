---
summary: "The 20 continuous engineering guardrails (loading, sync, navigation, touch, typography, idempotency) with their applicability to Pip, current compliance status, evidence and how to verify. Binding quality gate for every feature, fix and review."
type: checklist
scope: repo-wide
has_rules: true
read_when: "Implementing or reviewing any user-facing feature, screen, mutation or API endpoint; doing a quality audit; marking a feature done; changing loading/optimistic/offline behaviour, gestures, sheets, animations, OTP/phone sign-in, number display or financial mutations (expenses, goal contributions, closing the day)."
keywords:
  [
    guardrails,
    quality,
    skeleton,
    optimistic updates,
    stale-while-revalidate,
    pre-rendering,
    blurhash,
    undo toast,
    swipe to dismiss,
    interruptible animations,
    predictive back,
    hit slop,
    safe area,
    otp autofill,
    tabular numbers,
    balanced headlines,
    continuous corners,
    idempotency,
    definition of done,
  ]
---

# Engineering guardrails

Treat these as continuous guardrails, not a one-time checklist. Consider them before, during and after every task.
Statuses: **COMPLIANT** (implemented and verified, with evidence) · **MISSING** (applicable, not implemented) ·
**NEEDS IMPROVEMENT** · **NOT APPLICABLE** · **UNVERIFIED**. Never mark COMPLIANT without evidence.

_Last updated: M0 (no application code yet)._

| #   | Guardrail                | Applies to Pip                 | Status         | Where it matters                                                                                                                                                          | Priority | Verification                                                 |
| --- | ------------------------ | ------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------ |
| 1   | Skeleton loaders         | Yes                            | MISSING        | First load of Today (pastel tile skeletons), Tonight deck skeleton. Never a full-screen spinner.                                                                          | High     | Throttle network; no layout shift when data lands            |
| 2   | Optimistic updates       | Yes                            | MISSING        | Tile tap log, add sheet, swipe delete, Undo, goal +€5/10/20 — with rollback/queue on failure                                                                              | Critical | Airplane mode: UI updates instantly, entry shows "Will sync" |
| 3   | Stale-while-revalidate   | Yes                            | MISSING        | TanStack Query + persisted cache: Today opens instantly offline, refreshes in background                                                                                  | High     | Cold start offline shows last data                           |
| 4   | Pre-rendering            | Not applicable (v1)            | NOT APPLICABLE | Native app + API-only Next.js. Re-evaluate if a marketing site / privacy page is built in Next.js                                                                         | —        | —                                                            |
| 5   | BlurHash placeholders    | Not applicable (v1)            | NOT APPLICABLE | All imagery is local SVG; no remote photos                                                                                                                                | —        | Re-evaluate if user images are added                         |
| 6   | Command menu             | Not applicable                 | NOT APPLICABLE | Mobile app with 3 tabs                                                                                                                                                    | —        | —                                                            |
| 7   | Shortcut hints           | Not applicable                 | NOT APPLICABLE | No keyboard-driven UI                                                                                                                                                     | —        | —                                                            |
| 8   | Undo toasts              | Yes                            | MISSING        | After every log and every delete; 3.2 s countdown; Undo restores row + XP. No Undo for irreversible ops (close day, delete account)                                       | Critical | Log→Undo and Delete→Undo restore state and XP                |
| 9   | View transitions         | Partially (native equivalents) | MISSING        | Screen enter, sheet, modal transitions per motion spec; respect Reduce Motion                                                                                             | Medium   | Reduce Motion on → fades only                                |
| 10  | Swipe-to-dismiss sheets  | Yes                            | MISSING        | Add sheet, Category library: swipe down / tap outside / ✕; must not fight inner scroll or keypad                                                                          | High     | Scroll inside library doesn't dismiss sheet                  |
| 11  | Interruptible animations | Yes                            | MISSING        | Deck teaching demo cancels on touch; heartbeat never blocks taps; toast never blocks UI                                                                                   | High     | Grab card mid-demo → follows finger                          |
| 12  | Predictive back          | Yes (Android)                  | MISSING        | Modals/sheets/deck close correctly on Android back; unsaved Add sheet amount handled                                                                                      | Medium   | Android 14+ back gesture on each modal                       |
| 13  | Hit slop                 | Yes                            | MISSING        | All targets ≥ 44×44: chips, ✕, keypad, − / +, tab bar, stat chips                                                                                                         | High     | Accessibility inspector / manual on small phone              |
| 14  | Safe area insets         | Yes                            | MISSING        | Tab bar, glass +, toasts, sheets, full-screen modals; edge-to-edge Android                                                                                                | Critical | iPhone with Dynamic Island + Android gesture nav             |
| 15  | One-time code autofill   | Yes                            | MISSING        | Phone sign-in code: `textContentType="oneTimeCode"` / `autoComplete="sms-otp"`, paste full code                                                                           | High     | Receive SMS → autofill suggestion appears                    |
| 16  | Tabular numbers          | Yes                            | MISSING        | Every amount, XP, coins, streak, timers, week totals                                                                                                                      | High     | Values change without layout jitter                          |
| 17  | Balanced headlines       | Partially                      | MISSING        | RN has no `text-wrap: balance`; keep titles short (AI ≤ 40 chars), test at 320pt and 1.3× text                                                                            | Low      | Visual check on small screens                                |
| 18  | Continuous corners       | Yes                            | MISSING        | Radii from tokens; iOS `borderCurve: 'continuous'`; nested radii consistent                                                                                               | Medium   | Visual review vs prototype                                   |
| 19  | Idempotency keys         | Yes — critical                 | MISSING        | `expenses.client_id` unique; onboarding idempotent; review cached per day; **close day must be atomic and safe on double submit** (OPEN_QUESTIONS Q2); goal contributions | Critical | Double-tap tile → one row; double POST close → one reward    |
| 20  | Amazon safe triangle     | Not applicable                 | NOT APPLICABLE | No hover menus                                                                                                                                                            | —        | —                                                            |

## Definition of done

A task is done only when: applicable guardrails were considered; loading / empty / error / success / offline states
exist; responsive (320pt → large phones) and accessibility (labels, contrast, Dynamic Type, Reduce Motion) considered;
relevant checks pass; no known critical regression; docs updated; remaining gaps reported.

## Maintenance

When a change affects a row, update its **Status** and add evidence (file paths) in the "Where it matters" column.
