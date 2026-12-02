/** Database values (enum public.persona). UI names differ — see docs/product/PRODUCT_OVERVIEW.md. */
export const PERSONAS = ['worker', 'student', 'family', 'freelance'] as const
export type Persona = (typeof PERSONAS)[number]

export const PERSONA_LABEL: Record<Persona, string> = {
  worker: 'Construction',
  student: 'Student',
  family: 'Family',
  freelance: 'Freelancer',
}
