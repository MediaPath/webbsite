import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const schema = z.object({
  title: z.string(),
  seoTitle: z.string().max(60).optional(),
  description: z.string().max(160),
  pubDate: z.coerce.date(),
  updated_at: z.coerce.date().optional(),
  author: z.string().default('MediaPath EU'),
  topic: z.string(),
  cover: z.enum(['merge', 'gates', 'timeline']),
})

export const collections = {
  blog: defineCollection({
    loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
    schema,
  }),
  article: defineCollection({
    loader: glob({ base: './src/content/article', pattern: '**/*.md' }),
    schema,
  }),
}
