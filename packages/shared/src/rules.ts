import { money, round2 } from './money'
import type { Card, Facts } from './review'

type Habit = Pick<Card, 'icon' | 'title' | 'body' | 'impact'>

/**
 * Built-in cards (guide §6.5). They are the fallback when the AI is unavailable and the base the AI rewrites.
 * Every number here is computed from Facts — the AI may only reword title/body/impact.
 * Used by the API and by the app offline.
 */
export function ruleCards(f: Facts): Card[] {
  const m = (n: number) => money(n, f.currency, f.language)
  const goal = f.goal?.label ?? 'your goal'

  const first: Card =
    f.left > 0
      ? {
          id: 'save',
          slot: 'save',
          tag: 'SAVE',
          icon: f.goal?.icon ?? 'shield',
          amount: f.left,
          title: `Move ${m(f.left)} to ${goal}`,
          body: `You stayed under your ${m(f.daily_budget)} today. Put the rest away now, before it quietly disappears.`,
          impact: `+${m(f.left)} to ${goal}`,
        }
      : {
          id: 'reset',
          slot: 'reset',
          tag: 'RESET',
          icon: 'shield',
          title: `Tomorrow: stay under ${m(f.daily_budget)}`,
          body:
            f.left < 0
              ? `You went ${m(-f.left)} over today. It happens. Tomorrow is a fresh start.`
              : `You used all of today's budget. Tomorrow is a fresh start.`,
          impact: `Keeps your ${f.streak}-day streak`,
        }

  const habit: Card = { id: 'habit', slot: 'habit', tag: 'HABIT', ...habitFor(f, m, goal) }

  const third: Card =
    f.budget_source === 'company'
      ? {
          id: 'company',
          slot: 'company',
          tag: 'COMPANY',
          icon: 'bills',
          title: "Snap today's receipts",
          body: `Your ${m(f.daily_budget)} a day comes from your company. Keep fuel and tool receipts so you get every cent back.`,
          impact: 'Money back from work',
        }
      : {
          id: 'challenge',
          slot: 'challenge',
          tag: 'CHALLENGE',
          icon: 'fun',
          title: 'Try a no-spend Sunday',
          body: `One day a week with no spending adds about ${m(f.daily_budget)} a week to ${goal}.`,
          impact: `+${m(f.daily_budget)} a week`,
        }

  return [first, habit, third]
}

function habitFor(f: Facts, m: (n: number) => string, goal: string): Habit {
  const top = f.top
  if (!top) {
    return {
      icon: 'tag',
      title: 'Log everything tomorrow',
      body: 'Even the small things. Tips get sharper with every tap.',
      impact: 'Better tips',
    }
  }
  switch (top.key) {
    case 'lunch':
      return {
        icon: 'lunch',
        title: 'Pack lunch twice this week',
        body: `Lunch from home two days a week saves about ${m(16)}. Straight into ${goal}.`,
        impact: `About ${m(16)} a week`,
      }
    case 'fuel':
      return {
        icon: 'fuel',
        title: 'Share the ride two days',
        body: 'Fuel is your biggest cost today. Riding with a coworker twice a week can cut it close to half.',
        impact: `About ${m(round2(top.amount * 0.8))} a week`,
      }
    case 'coffee':
      return {
        icon: 'coffee',
        title: 'Bring coffee from home',
        body: 'A thermos in the morning instead of buying one adds up faster than it looks.',
        impact: `About ${m(10)} a week`,
      }
    case 'food':
      return {
        icon: 'food',
        title: 'Cook one more meal at home',
        body: `One home-cooked meal instead of eating out moves ${goal} closer every week.`,
        impact: `About ${m(12)} a week`,
      }
    case 'groceries':
      return {
        icon: 'groceries',
        title: 'Shop once, with a list',
        body: 'One planned shop a week usually costs less than three quick stops.',
        impact: `About ${m(20)} a week`,
      }
    case 'cigarettes':
      return {
        icon: 'cigarettes',
        title: 'One pack fewer a week',
        body: `Cigarettes were the biggest part of today. One pack fewer a week moves about ${m(16)} a month to ${goal}.`,
        impact: `About ${m(16)} a month`,
      }
    case 'drinks':
      return {
        icon: 'drinks',
        title: 'Pick two drink-free evenings',
        body: `Drinks led today. Two evenings off a week adds up quickly for ${goal}.`,
        impact: `About ${m(10)} a week`,
      }
    default: {
      const cap = Math.max(1, Math.round(top.amount * 0.7))
      return {
        icon: top.icon,
        title: `Cap ${top.label} at ${m(cap)}`,
        body: `${top.label} was the biggest part of today. A small cap tomorrow is an easy win.`,
        impact: `About ${m(round2(top.amount * 0.3 * 5))} a week`,
      }
    }
  }
}
