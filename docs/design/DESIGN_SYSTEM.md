---
summary: "Defines Pip's design tokens (colors, profile accents, typography, radii, spacing, shadows), component states, icon rules, motion specs, Reduce Motion and accessibility requirements. These rules are binding for all UI in apps/mobile."
type: rules
scope: apps/mobile
has_rules: true
read_when: "Creating or styling any component or screen in apps/mobile; editing lib/theme.ts or tokens; choosing colors, fonts, sizes, radii, shadows or spacing; adding icons; writing animations with Reanimated or gestures; anything about accessibility labels, contrast, Dynamic Type, haptics or Reduce Motion."
keywords:
  [
    design system,
    tokens,
    theme,
    colors,
    linen,
    primary green,
    accents,
    manrope,
    typography,
    tabular numbers,
    radius,
    spacing,
    shadow,
    motion,
    reanimated,
    easing,
    spring,
    reduce motion,
    accessibility,
    icons,
    svg,
    haptics,
    z-index,
  ]
---

# Design system

Warm, calm and grown-up: linen background, white cards with fine borders, **one green action color**, pastel
categories with illustrated icons. No mascots, no thick outlines, no pure black buttons (Apple sign-in excepted).

**All values come from `apps/mobile/src/lib/theme.ts`** (generated from / mirroring `tokens.json`). Never hard-code a hex,
size or duration in a component.

## Colors

| Token            | Hex       | Use                                  |
| ---------------- | --------- | ------------------------------------ |
| `linen`          | `#F7F4EF` | App background, sheets               |
| `card`           | `#FFFFFF` | Cards, fields, keys                  |
| `line`           | `#E9E2D8` | Card and chip borders                |
| `lineStrong`     | `#DED6CB` | Field and secondary button borders   |
| `beige`          | `#EDE7DE` | Date tags, quiet chips               |
| `ink`            | `#1F1B18` | Main text, icon outlines             |
| `body`           | `#4A423C` | Long text                            |
| `muted`          | `#6B625B` | Secondary text                       |
| `primary`        | `#2F7A58` | All primary buttons, Undo, links     |
| `primaryPressed` | `#25654A` | Pressed primary                      |
| `danger`         | `#D9473B` | Swipe delete area, deleted toast dot |
| `dangerArmed`    | `#B3261E` | Delete armed ("Release")             |
| `over`           | `#FF8A3D` | Over-budget bars                     |
| `overText`       | `#B3390A` | "OVER" number                        |
| `disabled`       | `#ECE7E0` | Disabled buttons (text = muted)      |
| `error`          | `#C2410C` | Field error border                   |
| `gold`           | `#E9B23A` | Logo coin                            |
| `sprout`         | `#7BC67E` | Logo leaf                            |

Profile accents (`accent` / `soft` / `line` / `inkOnSoft`):

| Profile      | Accent    | Soft      | Line      | Ink on soft |
| ------------ | --------- | --------- | --------- | ----------- |
| Construction | `#E9B23A` | `#F8EEDB` | `#EBD9B4` | `#6E4A00`   |
| Student      | `#7FA3D6` | `#E9EEF5` | `#CCD8E8` | `#2A4E80`   |
| Family       | `#D99AA4` | `#F6E9EA` | `#E8CDD1` | `#8A3446`   |
| Freelancer   | `#7CBF98` | `#E7F1EB` | `#C7DECF` | `#245C40`   |

Accent colors the progress bar, active tab, level chip, + tile and celebration. **Primary buttons are always green.**

## Typography

Manrope (500/600/700/800) via `@expo-google-fonts/manrope`. **Amounts always use tabular numbers**
(`fontVariant: ['tabular-nums']`, letter-spacing −0.02em).

| Style        | Size / weight                | Use                          |
| ------------ | ---------------------------- | ---------------------------- |
| Display      | 56–64 / 800                  | Wordmark, celebration number |
| Title        | 28 / 700, −0.03em            | Screen titles                |
| Card title   | 26 / 700                     | Tip cards                    |
| Amount large | 30–36 / 700 tabular          | Wallet numbers, amount field |
| Heading      | 19–20 / 700                  | Sections, sheet titles       |
| Body         | 15–16 / 600 (500 long text)  | Rows, descriptions           |
| Label        | 13–14 / 700                  | Tiles, chips, small buttons  |
| Caption      | 11–12 / 700 uppercase +0.1em | "SPENT TODAY", "LEFT"        |

## Shape, spacing, elevation

Radii: card 22 · tile/row 18 · button 16 · field 14 · chip 12 · sheet top 28 · deck card 28 · + button 22.
Spacing scale: 4, 6, 8, 10, 12, 14, 16, 18, 20, 24. Screen padding 18; section gap 18.
Card shadow: `0 1 2 rgba(31,27,24,.04)` + `0 10 24 rgba(31,27,24,.05)`. Primary button shadow `0 8 18 rgba(47,122,88,.22)`.
Sheet dim `rgba(31,27,24,.40)`. **Touch targets ≥ 44×44** (use `hitSlop` when the visual is smaller).
Layering: tab bar 5 · + 6 · sheets/dim 20–21 · celebration 30 · toast 40. Sheets always cover the tab bar.

## Components

| Component | Default                                          | Pressed                                          | Disabled                                    |
| --------- | ------------------------------------------------ | ------------------------------------------------ | ------------------------------------------- |
| Primary   | `primary` bg, white 16/700, h56 r16              | `primaryPressed`, scale .97, light haptic        | `disabled` bg, `muted` text, label says why |
| Secondary | white, 1pt `lineStrong`, ink text                | scale .97                                        | as primary disabled                         |
| Apple     | black (Apple guideline)                          | scale .97                                        | —                                           |
| Field     | white, 1.5pt `lineStrong`, r14, h54, label above | focus: 1.5pt ink + 4pt ring `rgba(31,27,24,.08)` | error: `error` border + helper text         |

## Icons

- Category icons: 31 illustrated SVGs, 40×40 grid, ink outline 1.6pt, round joins, flat fills, no gradients;
  render with `react-native-svg`.
- UI icons: Lucide (`lucide-react-native`), 24 grid, 2.2pt stroke.

## Motion

Curves: `ease = Easing.bezier(.32,.72,0,1)` for sheets/screens; spring `{ damping: 14, stiffness: 180 }` for pops.
Full table: guide §7.6 (screen enter 500 ms, sheet 550/300 ms, toast 500 ms + 3.2 s countdown, heartbeat 1.9 s loop,
deck release > 90pt…).

- **Animations never block input** and are interruptible.
- **Reduce Motion** (`useReducedMotion()`): skip loops (heartbeat, floats, rays, deck demo); keep simple fades.

## Accessibility

- Text contrast ≥ 4.5:1. Never color alone ("OVER" label + orange; "DO IT/SKIP" words + color).
- Every icon-only button has `accessibilityLabel` (e.g. "Add an expense", "Delete Transport €3").
- Every gesture has a button alternative (Delete button on rows; Skip / Do it buttons; `accessibilityActions` on rows).
- Dynamic Type up to 1.3× without clipping — flex, not fixed heights, for text rows.
- Safe areas respected on every screen (`react-native-safe-area-context`).
