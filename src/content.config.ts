import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('Arjun Mehta'),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    lang: z.literal('en').default('en'),
    relatedRoutes: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    placeholderFares: z.boolean().default(false),
  }),
});

export const collections = { blog };
