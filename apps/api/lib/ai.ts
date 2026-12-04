import 'server-only'

import Anthropic from '@anthropic-ai/sdk'
import type { Card, Facts } from '@pip/shared'
import { z } from 'zod'

import { env } from './env'

const Output = z.object({
  cards: z
    .array(
      z.object({
        slot: z.string(),
        title: z.string().min(1).max(40),
        body: z.string().min(1).max(140),
        impact: z.string().min(1).max(36),
      }),
    )
    .length(3),
})

const systemPrompt = (language: string, currency: string, slots: string[]) =>
  `You write three short evening cards for a money app called Pip.
Tone: warm, calm, adult, never shaming, no emojis, no exclamation marks.
Use ONLY the numbers given in FACTS. Never invent amounts, dates or percentages.
Never mention debt products, investments or loans. Keep cigarette and drink cards neutral and money-focused.
Each card: title max 40 characters, body max 140 characters, impact max 36 characters.
Write in ${language === 'sq' ? 'Albanian' : 'English'}. Currency symbol: ${currency}.
Return ONLY JSON that matches this schema:
{ "cards": [ { "slot": "save|reset|habit|company|challenge", "title": string, "body": string, "impact": string } x3 ] }
Card slots must be exactly, in this order: ${slots.join(', ')}.`

const numbersIn = (s: string) => s.match(/\d+(?:[.,]\d+)?/g)?.map((n) => n.replace(',', '.')) ?? []

/**
 * Ask the model to reword the rule cards. Throws on any problem — the caller keeps the rule cards.
 * The AI only returns words; ids, slots, icons and amounts always come from ruleCards().
 */
export async function writeCards(
  facts: Facts,
  rules: Card[],
): Promise<Pick<Card, 'title' | 'body' | 'impact'>[]> {
  const { ANTHROPIC_API_KEY, AI_MODEL } = env()
  if (!ANTHROPIC_API_KEY || !AI_MODEL) throw new Error('ai_not_configured')

  const slots = rules.map((r) => r.slot)
  const suggested = Object.fromEntries(rules.map((r) => [r.slot, r.impact]))
  const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY })

  const res = await client.messages.create(
    {
      model: AI_MODEL,
      max_tokens: 700,
      system: systemPrompt(facts.language, facts.currency, slots),
      messages: [
        {
          role: 'user',
          content: JSON.stringify({ ...facts, slots, suggested_impacts: suggested }),
        },
      ],
    },
    { timeout: 6000 },
  )

  const text = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
  const out = Output.parse(JSON.parse(json))

  // Every number in the words must already exist in the facts or the rule cards.
  const allowed = new Set([
    ...numbersIn(JSON.stringify(facts)),
    ...numbersIn(JSON.stringify(rules)),
  ])
  out.cards.forEach((c, i) => {
    if (c.slot !== slots[i]) throw new Error('slot_mismatch')
    for (const n of numbersIn(`${c.title} ${c.body} ${c.impact}`)) {
      if (!allowed.has(n)) throw new Error('invented_number')
    }
  })
  return out.cards.map(({ title, body, impact }) => ({ title, body, impact }))
}
