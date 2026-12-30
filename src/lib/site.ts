import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

export const clubName = 'McGill Engineering & Science in Finance';

export async function getSettings() {
  const entry = await getEntry('settings', 'site');
  if (!entry) throw new Error('src/content/settings.yaml is missing its "site" entry.');
  return entry.data;
}

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) =>
  a.data.order - b.data.order;

export const getArms = async () => (await getCollection('arms')).sort(byOrder);
export const getPartners = async () => (await getCollection('partners')).sort(byOrder);

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export const longDate = (d: Date) =>
  d.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Today's date in Montreal, as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });

/** Past events newest first, upcoming events soonest first. An event is past from the day after it. */
export async function getEvents() {
  const all = await getCollection('events');
  const time = (e: CollectionEntry<'events'>) =>
    e.data.date?.getTime() ?? (e.data.listFirst ? Infinity : -Infinity);
  const upcoming = all.filter((e) => e.data.date && isoDate(e.data.date) >= today());
  const past = all.filter((e) => !upcoming.includes(e));
  return {
    upcoming: upcoming.sort((a, b) => time(a) - time(b)),
    past: past.sort((a, b) => (time(a) === time(b) ? 0 : time(b) > time(a) ? 1 : -1)),
  };
}

const sameFirm = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The entry in partners.yaml for a firm we have met, which holds its logo. Undefined when it is not there. */
export const findFirm = async (name: string) =>
  (await getPartners()).find((p) => p.data.type === 'hosted' && p.data.name && sameFirm(p.data.name, name))?.data;

/** Every firm that has an event, most recently met first. A firm missing from partners.yaml is shown by name, without a logo. */
export async function getFirms() {
  const { past, upcoming } = await getEvents();
  const firms: { name: string; logo?: string | null; size?: number; past: typeof past; upcoming: typeof past }[] = [];
  for (const [kind, events] of [['past', past], ['upcoming', upcoming]] as const) {
    for (const event of events) {
      let firm = firms.find((f) => sameFirm(f.name, event.data.firm));
      if (!firm) {
        const known = await findFirm(event.data.firm);
        firm = { name: known?.name ?? event.data.firm, logo: known?.logo, size: known?.size, past: [], upcoming: [] };
        firms.push(firm);
      }
      firm[kind].push(event);
    }
  }
  return firms;
}

/** For a firm we have not met yet: the day after which the browser shows it. */
export const shownAfter = (firm: { past: unknown[]; upcoming: CollectionEntry<'events'>[] }) =>
  firm.past.length === 0 && firm.upcoming[0]?.data.date ? isoDate(firm.upcoming[0].data.date) : undefined;

const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/{events,places,headshots,partners,alumni}/*.{jpg,jpeg,png,webp,svg}',
  { eager: true },
);

/** Finds a photo by file name. Returns undefined when the file is not there, so pages still build. */
export const findPhoto = (folder: 'events' | 'places' | 'headshots' | 'partners' | 'alumni', name: string) =>
  files[`/src/assets/${folder}/${name}`]?.default;

/** Finds a firm's logo, and sizes it so wide and square logos look equally important. */
export function firmLogo(name: string | null | undefined, scale = 1) {
  if (!name) return undefined;
  const file = findPhoto('partners', name) ?? findPhoto('alumni', name);
  if (!file) throw new Error(`The logo "${name}" is not in src/assets/partners/ or src/assets/alumni/.`);
  const width = Math.round(Math.sqrt(6200 * (file.width / file.height)) * scale);
  return { src: file.src, width, height: Math.round((width * file.height) / file.width) };
}
