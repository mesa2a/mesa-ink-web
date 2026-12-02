// data/motion/*.json の形（scripts/motion/catalog.mjs が生成する）
export interface MotionFeature {
  name: string
  note: string
}

export interface MotionCard {
  id: string
  no: number
  accent: string
  tone: 'cute' | 'cool'
  title: string
  en: string
  tags: string[]
  desc: string
  stage: string
  css: string
  features: MotionFeature[]
}

export interface MotionSectionMeta {
  id: string
  slug: string
  letter: string
  en: string
  title: string
  lead: string
  accent: string
  count: number
}

export interface MotionSectionLink {
  slug: string
  title: string
  en: string
}

export interface MotionIndex {
  total: number
  common: string
  sections: Array<MotionSectionMeta & { featured: MotionCard | null }>
}

export interface MotionSection extends MotionSectionMeta {
  common: string
  prev: MotionSectionLink | null
  next: MotionSectionLink | null
  all: Array<MotionSectionLink & { letter: string; count: number }>
  cards: MotionCard[]
}
