export const hierarchies = {
  balanced: ['hero', 'overview', 'careers', 'study-formats', 'curriculum', 'admission', 'related', 'faq', 'contact'],
  conversion: ['hero', 'study-formats', 'admission', 'overview', 'curriculum', 'careers', 'related', 'faq', 'contact'],
  exploration: ['hero', 'overview', 'curriculum', 'careers', 'related', 'admission', 'study-formats', 'faq', 'contact'],
} as const

export type Hierarchy = keyof typeof hierarchies
