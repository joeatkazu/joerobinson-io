import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string().optional(),
    publishedDate: z.string().optional(),
    published: z.string().nullable().optional(),
    canonicalUrl: z.string().optional(),
    sourceUrl: z.string().optional(),
    url: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

// Case studies are written by the case-studies tool (~/case-studies) and then edited by hand.
// Each lives in its own folder (case-studies/<slug>/index.md) with its approved images next to it.
const caseStudies = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    client: z.string(),
    role: z.string(),
    period: z.string(),
    start: z.string().optional(),
    end: z.string().optional(),
    headlineMetric: z
      .object({
        value: z.string(),
        label: z.string(),
        baseline: z.string().nullable().optional(),
        endpoint: z.string().nullable().optional(),
        period: z.string().optional(),
      })
      .optional(),
    publishedDate: z.string().nullable().optional(),
    draft: z.boolean().default(true),
    tags: z.array(z.string()).optional(),
    cta: z.object({ text: z.string(), href: z.string() }).optional(),
  }),
});

export const collections = { blog, 'case-studies': caseStudies };
