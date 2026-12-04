---
summary: "Pre-release checklist: device QA scenarios, App Store/Play requirements, and the legal/privacy go-live items (privacy policy, terms, GDPR, deletion, retention, processors, licences) adapted to Pip. Binding before any public release."
type: checklist
scope: repo-wide
has_rules: true
read_when: "Preparing a TestFlight/Play/production release; writing the privacy policy, terms or store listing; adding a third-party service that processes user data; implementing data export, retention or account deletion; running the M4 QA pass."
keywords:
  [
    launch,
    release,
    qa,
    app store,
    play store,
    privacy policy,
    terms,
    gdpr,
    data deletion,
    retention,
    dpa,
    processors,
    licences,
    testflight,
    store review,
    financial advice disclaimer,
  ]
---

# Launch checklist

## QA (2 iPhones + 2 Androids)

- [ ] Sign in with Apple, Google, phone on iOS and Android
- [ ] Onboarding: every profile, custom budget, company mode
- [ ] Tile tap logs once (double-tap ≠ two rows)
- [ ] Undo after log and after delete; XP goes back
- [ ] Swipe: short stays open, long deletes, vertical scroll still works
- [ ] Category library: search "duhan", "kafe", create custom, remove, − / +
- [ ] Add sheet: Add buttons visible above tab bar and keyboard
- [ ] Tonight: swipe both ways, buttons, demo only first time; close twice → 409 handled
- [ ] Streak: consecutive days, skipped day, closing after midnight
- [ ] Timezone: day boundaries in Kosovo and while travelling
- [ ] Offline: airplane mode → log 3 → reconnect → no duplicates
- [ ] AI timeout / bad JSON → rule cards appear
- [ ] Reduce Motion → no loops; Dynamic Type 130%; VoiceOver/TalkBack labels
- [ ] Isolation: user B cannot read or change user A's data through any API endpoint
- [ ] Cold start < 2 s on mid-range Android
- [ ] Delete account removes everything

## Legal and privacy (adapted for Pip)

- [ ] **Privacy policy** (public URL): data collected (account info, expenses, notes), purpose, storage (Neon EU), processors, retention, user rights
- [ ] **Terms & conditions**, incl. "Guidance, not financial advice"
- [ ] **GDPR applies** (EU users, EU region): lawful basis = contract performance for core features; consent for optional analytics
- [ ] **Cookie/tracking consent**: only if analytics/marketing SDKs are added; no tracking before consent where required
- [ ] **Marketing consent**: none in v1; opt-in only if added
- [ ] **Data deletion**: in-app delete account (Apple requirement) + documented manual request path
- [ ] **Data retention**: define (e.g. data kept until account deletion; `xp_events` and logs retention)
- [ ] **Data processing agreements**: Clerk, Neon, Vercel, AI provider, analytics — accept their DPAs
- [ ] **Third-party disclosure**: listed in privacy policy; AI provider receives only computed facts, no notes/names
- [ ] **Data security**: user scoping tested, keys only server-side, production keys rotated from dev
- [ ] **Breach procedure**: who is notified, 72-hour GDPR notification path
- [ ] **Intellectual property**: icons/illustrations ownership confirmed; app name/trademark check for "Pip"
- [ ] **Open-source licences**: run a licence check on dependencies; include notices if required
- [ ] **Payments & subscriptions**: none in v1 ("free core"); if paid extras come, disclose price, renewal, cancellation
- [ ] Store privacy labels: account info + user content linked to user, not used for tracking; no bank data

> Legal content must be reviewed by a qualified person before launch.
