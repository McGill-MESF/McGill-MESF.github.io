import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const optional = z.string().nullish();
const link = z.url().nullish();

const settings = defineCollection({
  loader: file('src/content/settings.yaml'),
  schema: z.object({
    preview: z.boolean(),
    recruitment: z
      .object({
        status: z.enum(['soon', 'open', 'closed']),
        memberForm: z.url(),
        recruitmentForm: link,
      })
      .refine((r) => r.status !== 'open' || r.recruitmentForm, {
        message: 'Add the recruitmentForm link before setting status to open.',
      }),
    numbers: z.object({ firms: z.coerce.string(), members: z.coerce.string() }),
    teamTerm: z.string(),
    address: z.array(z.string()),
    contact: z.object({ sponsorship: z.email() }),
    social: z.object({ linkedin: z.url(), instagram: z.url() }),
  }),
});

const arms = defineCollection({
  loader: file('src/content/arms.yaml'),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    short: z.string(),
    lead: reference('team'),
    summary: z.string(),
    intro: z.string(),
    theme: z.enum(['quant', 'fund']),
    program: z.array(z.object({ title: z.string(), text: z.string(), drawing: z.enum(['office', 'merger', 'lecture', 'table', 'code', 'distribution', 'risk']) })).default([]),
    output: optional,
    photo: optional,
    terms: z.array(z.object({
      term: z.string(),
      meaning: z.string(),
      mark: z.enum(['histogram', 'walk', 'steps', 'minimum', 'growth', 'discount', 'candles', 'ledger', 'stack', 'peers']).optional(),
    })),
  }),
});

const team = defineCollection({
  loader: file('src/content/team.yaml'),
  schema: z.object({
    order: z.number(),
    teams: z.array(z.enum(['execs', 'quant', 'fund'])).min(1),
    name: z.string(),
    role: z.string(),
    department: optional,
    email: z.email(),
    linkedin: link,
  }),
});

const partners = defineCollection({
  loader: file('src/content/partners.yaml'),
  schema: z.object({
    order: z.number(),
    type: z.enum(['sponsor', 'hosted']),
    name: optional,
    url: link,
    /** File name inside src/assets/partners/ or src/assets/alumni/ */
    logo: optional,
    size: z.number().positive().default(1),
    description: optional,
  }),
});

const alumniFirms = defineCollection({
  loader: file('src/content/alumni-firms.yaml'),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    /** File name inside src/assets/alumni/ */
    logo: optional,
    size: z.number().positive().default(1),
  }),
});

const images = defineCollection({
  loader: file('src/content/images.yaml'),
  schema: z.object({
    file: z.string(),
    alt: z.string(),
    creditName: z.string(),
    creditUrl: link,
    creditSource: optional,
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/events' }),
  schema: z.object({
    firm: z.string(),
    title: z.string(),
    format: z.string(),
    date: z.coerce.date().nullish(),
    /** Shown in place of the date when the exact day is not known, for example Winter 2026 */
    when: optional,
    listFirst: z.boolean().default(false),
    place: optional,
    summary: z.string(),
    photos: z.array(z.object({ file: z.string(), alt: z.string(), caption: optional, focus: optional })).default([]),
  }),
});

const research = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/research' }),
  schema: z.object({
    title: z.string(),
    arm: reference('arms'),
    type: z.enum(['paper', 'deck']),
    date: z.coerce.date(),
    authors: z.array(z.string()),
    summary: z.string(),
    /** File name inside public/research/ */
    pdf: z.string().endsWith('.pdf'),
    cover: optional,
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { settings, arms, team, partners, alumniFirms, images, events, research };
