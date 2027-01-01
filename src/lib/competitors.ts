// What a home uses today, asked on the contact form. Copy of the list in
// frontend/src/lib/competitors.ts and backend
// src/common/constants/competitor-products.ts (the backend's Prisma enum
// CompetitorProduct is the source of truth; keep all three in step until it
// moves into @rashadgit/shared-types).
export const COMPETITOR_PRODUCTS = [
  { value: 'osiris', label: 'Osiris' },
  { value: 'passare', label: 'Passare' },
  { value: 'tribute', label: 'Tribute (FrontRunner)' },
  { value: 'srs', label: 'SRS Computing' },
  { value: 'halcyon', label: 'Halcyon' },
  { value: 'gather', label: 'Gather' },
  { value: 'one_director', label: '1Director' },
  { value: 'fdms', label: 'FDMS' },
  { value: 'smart_director', label: 'Smart Director' },
  { value: 'crakn', label: 'CRAKN' },
  { value: 'paper_spreadsheets', label: 'Paper / spreadsheets' },
  { value: 'other', label: 'Other…' },
] as const;

export type CompetitorProduct = (typeof COMPETITOR_PRODUCTS)[number]['value'];
