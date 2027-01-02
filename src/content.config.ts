import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { INSTRUMENT_IDS } from './lib/instruments';

const charts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/charts' }),
  schema: z.object({
    title: z.string(),
    artist: z.string(),
    artistSlug: z.string(),
    album: z.string(),
    albumSlug: z.string(),
    albumType: z
      .enum(['Álbum de estudio', 'Edición Deluxe', 'EP', 'Recopilatorio', 'Sencillo'])
      .default('Álbum de estudio'),
    year: z.number().int().min(1900).max(2100),
    track: z.number().int().min(1).optional(),
    featuring: z.string().optional(),
    instrument: z.enum(INSTRUMENT_IDS),
    instrumentDetail: z.string().optional(),
    chartType: z.enum(['Acordes', 'Tablatura', 'Acordes y tablatura']).default('Acordes'),
    level: z.enum(['Principiante', 'Intermedio', 'Avanzado']).default('Intermedio'),
    key: z.string(),
    tuning: z.string().default('Estándar (E A D G B E)'),
    capo: z.number().int().min(0).max(12).default(0),
    bpm: z.number().int().min(30).max(300).optional(),
    duration: z.string().optional(),
    status: z.enum(['verificado', 'comunidad', 'borrador']).default('comunidad'),
    tags: z.array(z.string()).default([]),
    description: z.string(),
    contributor: z.string().default('Comunidad Open Chords'),
    license: z.string().default('CC0-1.0'),
    youtubeId: z.string().optional(),
    chordTimeline: z
      .array(
        z.object({
          t: z.number().min(0),
          chord: z.string(),
          beats: z.number().int().min(1).max(16).optional(),
          section: z.string().optional(),
        }),
      )
      .optional(),
    updatedAt: z.coerce.date(),
  }),
});

export const collections = { charts };
