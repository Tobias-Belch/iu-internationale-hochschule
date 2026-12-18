// Independent expectations from docs/student-journey.md. Each row owns its section list.
const bwlBalanced = ['hero', 'overview', 'careers', 'study-formats', 'curriculum', 'admission', 'related', 'faq', 'contact']
const bwlConversion = ['hero', 'study-formats', 'admission', 'overview', 'curriculum', 'careers', 'related', 'faq', 'contact']
const bwlExploration = ['hero', 'overview', 'curriculum', 'careers', 'related', 'admission', 'study-formats', 'faq', 'contact']
const psychologieBalanced = ['hero', 'overview', 'careers', 'study-formats', 'curriculum', 'admission', 'related', 'contact']
const psychologieConversion = ['hero', 'study-formats', 'admission', 'overview', 'curriculum', 'careers', 'related', 'contact']
const psychologieExploration = ['hero', 'overview', 'curriculum', 'careers', 'related', 'admission', 'study-formats', 'contact']

export const expectedEntries = [
  {
    slug: 'bwl', query: '', hierarchy: 'balanced', format: null,
    sections: [...bwlBalanced], primaryHref: '#study-formats',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?format=virtual', hierarchy: 'balanced', format: 'virtual',
    sections: [...bwlBalanced], primaryHref: '#study-formats',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?format=dual', hierarchy: 'balanced', format: 'dual',
    sections: [...bwlBalanced], primaryHref: '#study-formats',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?intent=apply', hierarchy: 'conversion', format: null,
    sections: [...bwlConversion], primaryHref: '#study-formats',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?intent=apply&format=virtual', hierarchy: 'conversion', format: 'virtual',
    sections: [...bwlConversion], primaryHref: 'https://example.invalid/bwl/virtual',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?intent=apply&format=dual', hierarchy: 'conversion', format: 'dual',
    sections: [...bwlConversion], primaryHref: 'https://example.invalid/bwl/dual',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?intent=explore', hierarchy: 'exploration', format: null,
    sections: [...bwlExploration], primaryHref: '#curriculum',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?intent=explore&format=virtual', hierarchy: 'exploration', format: 'virtual',
    sections: [...bwlExploration], primaryHref: '#curriculum',
    warning: false, selector: true,
  },
  {
    slug: 'bwl', query: '?intent=explore&format=dual', hierarchy: 'exploration', format: 'dual',
    sections: [...bwlExploration], primaryHref: '#curriculum',
    warning: false, selector: true,
  },
  {
    slug: 'psychologie', query: '', hierarchy: 'balanced', format: null,
    sections: [...psychologieBalanced], primaryHref: '#study-formats',
    warning: true, selector: false,
  },
  {
    slug: 'psychologie', query: '?format=virtual', hierarchy: 'balanced', format: 'virtual',
    sections: [...psychologieBalanced], primaryHref: '#study-formats',
    warning: true, selector: false,
  },
  {
    slug: 'psychologie', query: '?intent=apply', hierarchy: 'conversion', format: null,
    sections: [...psychologieConversion], primaryHref: 'https://example.invalid/psychologie/virtual',
    warning: true, selector: false,
  },
  {
    slug: 'psychologie', query: '?intent=apply&format=virtual', hierarchy: 'conversion', format: 'virtual',
    sections: [...psychologieConversion], primaryHref: 'https://example.invalid/psychologie/virtual',
    warning: true, selector: false,
  },
  {
    slug: 'psychologie', query: '?intent=explore', hierarchy: 'exploration', format: null,
    sections: [...psychologieExploration], primaryHref: '#curriculum',
    warning: true, selector: false,
  },
  {
    slug: 'psychologie', query: '?intent=explore&format=virtual', hierarchy: 'exploration', format: 'virtual',
    sections: [...psychologieExploration], primaryHref: '#curriculum',
    warning: true, selector: false,
  },
] as const
