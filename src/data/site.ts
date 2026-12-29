export const SITE_NAME = 'MediaPath EU'
export const CURRENT_YEAR = new Date().getFullYear()

export const entity = {
  legalName: 'MediaPath OÜ',
  registryCode: '17000688',
  country: 'Estonia',
  founded: '2024',
} as const

export const primaryNav = [
  { label: 'About', href: '/about/' },
  { label: 'Services', href: '/services/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Articles', href: '/articles/' },
] as const

export const markets = ['North America', 'Europe', 'South America', 'South Africa'] as const
