import type {
  Article,
  BlogPosting,
  FAQPage,
  Organization,
  Service,
  WebPage,
  WebSite,
  WithContext,
} from 'schema-dts'
import { SITE_NAME, entity, markets } from '../data/site'

export const SITE_URL = 'https://mediapath.eu'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/mediapath-og.png`

const CONTEXT = 'https://schema.org'
const ORGANIZATION_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`

export type JsonLd = WithContext<
  WebSite | Organization | WebPage | Service | BlogPosting | Article | FAQPage
>

/** Absolute URL on the production origin; page paths always end with a slash. */
export function absoluteUrl(path: string): string {
  const url = new URL(path, SITE_URL)
  if (!/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('/')) {
    url.pathname += '/'
  }
  return url.toString()
}

export function createWebSiteSchema(): WithContext<WebSite> {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  }
}

export function createOrganizationSchema(): WithContext<Organization> {
  return {
    '@context': CONTEXT,
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    legalName: entity.legalName,
    url: absoluteUrl('/'),
    logo: `${SITE_URL}/logo.svg`,
    image: DEFAULT_OG_IMAGE,
    description:
      'iGaming affiliate marketing, media buying and user acquisition agency registered in Estonia.',
    foundingDate: entity.founded,
    identifier: {
      '@type': 'PropertyValue',
      name: 'Estonian registry code',
      value: entity.registryCode,
    },
    address: { '@type': 'PostalAddress', addressCountry: 'EE' },
    areaServed: [...markets],
  }
}

interface PageInput {
  name: string
  description: string
  path: string
}

export function createWebPageSchema({
  name,
  description,
  path,
  type = 'WebPage',
}: PageInput & {
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage'
}): WithContext<WebPage> {
  return {
    '@context': CONTEXT,
    '@type': type,
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: 'en',
    primaryImageOfPage: { '@type': 'ImageObject', url: DEFAULT_OG_IMAGE, contentUrl: DEFAULT_OG_IMAGE },
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  } as WithContext<WebPage>
}

export function createServiceSchema({ name, description, path }: PageInput): WithContext<Service> {
  return {
    '@context': CONTEXT,
    '@type': 'Service',
    name,
    serviceType: name,
    description,
    url: new URL(path, SITE_URL).toString(),
    provider: { '@id': ORGANIZATION_ID },
    areaServed: [...markets],
    audience: { '@type': 'BusinessAudience', audienceType: 'Licensed iGaming operators' },
  }
}

interface PostInput extends PageInput {
  author: string
  published: Date
  modified?: Date
}

function postFields({ name, description, path, author, published, modified }: PostInput) {
  return {
    headline: name,
    description,
    url: absoluteUrl(path),
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(path), name },
    image: DEFAULT_OG_IMAGE,
    datePublished: published.toISOString(),
    dateModified: (modified ?? published).toISOString(),
    inLanguage: 'en',
    author: { '@type': 'Organization', name: author, url: absoluteUrl('/about/') },
    publisher: {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: SITE_NAME,
      url: absoluteUrl('/'),
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.svg`, contentUrl: `${SITE_URL}/logo.svg` },
    },
  } as const
}

export function createBlogPostingSchema(input: PostInput): WithContext<BlogPosting> {
  return { '@context': CONTEXT, '@type': 'BlogPosting', ...postFields(input) }
}

export function createArticleSchema(input: PostInput): WithContext<Article> {
  return { '@context': CONTEXT, '@type': 'Article', ...postFields(input) }
}

export function createFAQPageSchema(
  items: ReadonlyArray<{ question: string; answer: string }>,
): WithContext<FAQPage> {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}
