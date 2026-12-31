import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const charts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/charts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['Chord exercise', 'Tab exercise']),
    level: z.enum(['Beginner', 'Beginner+']),
    tuning: z.string(),
    duration: z.string(),
    author: z.string(),
    attribution: z.string(),
    license: z.string(),
    source: z.string(),
    date: z.coerce.date(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { charts };
