import { getCollection, type CollectionEntry } from 'astro:content';
import settings from '../data/settings.json';
import { AGE_GROUPS, CATEGORIES, OCCASIONS, TECHNIQUES } from '../content.config';

export type Tutorial = CollectionEntry<'tutorials'>;
export type Product = CollectionEntry<'products'>;

export { settings };

/** When an Etsy shop is set, products are bought on Etsy and the basket and checkout are hidden. */
export const etsyShopUrl = settings.etsyShop ? `https://www.etsy.com/uk/shop/${settings.etsyShop}` : '';
export const sellsOnEtsy = Boolean(etsyShopUrl);

export const API_URL = (import.meta.env.PUBLIC_API_URL || 'https://api.sparklebykimberley.co.uk').replace(/\/$/, '');

export async function getTutorials(): Promise<Tutorial[]> {
  const all = await getCollection('tutorials', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf());
}

export async function getProducts(): Promise<Product[]> {
  const all = await getCollection('products', ({ data }) => !data.draft);
  return all.sort((a, b) => Number(b.data.featured) - Number(a.data.featured) || a.data.title.localeCompare(b.data.title));
}

/** Category names in shop order: the standard ones first, then any others (such as Etsy sections). */
export function shopCategories(products: Product[]): string[] {
  const used = new Set(products.map((p) => p.data.category));
  return [...CATEGORIES.filter((c) => used.has(c)), ...[...used].filter((c) => !(CATEGORIES as readonly string[]).includes(c)).sort()];
}

/** Adds the Amazon Associates tag to Amazon links, so plain Amazon links can be pasted into the CMS. */
export function affiliateLink(url: string): { href: string; amazon: boolean } {
  try {
    const u = new URL(url);
    const amazon = /(^|\.)amazon\.co\.uk$/.test(u.hostname);
    if (amazon && settings.amazonTag) u.searchParams.set('tag', settings.amazonTag);
    return { href: u.toString(), amazon };
  } catch {
    return { href: url, amazon: false };
  }
}

export function gbp(amount: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[()]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const audienceLabel: Record<string, string> = {
  adults: 'Grown-ups',
  kids: 'Little hands',
  family: 'Family',
};

export function timeLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} mins`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} hr ${m} mins` : `${h} hr${h > 1 ? 's' : ''}`;
}

export function timeBucket(minutes: number): string {
  if (minutes <= 30) return 'under-30';
  if (minutes <= 60) return '30-60';
  return 'over-60';
}

export function isoDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}`;
}

export function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function lowestPrice(p: Product): number {
  const prices = [p.data.price, ...p.data.variants.map((v) => v.price ?? p.data.price)];
  return Math.min(...prices);
}

// ---------- Hub pages (crafts by age, occasion and technique) ----------


export type AgeGroup = (typeof AGE_GROUPS)[number];

export const ageGroupInfo: Record<AgeGroup, { label: string; short: string; blurb: string; colour: string }> = {
  toddlers: {
    label: 'Crafts for toddlers',
    short: 'Toddlers',
    blurb: 'Big shapes, tearing, sticking and lots of colour. Short, simple makes for ages 2 to 3, with a grown-up close by.',
    colour: 'yellow',
  },
  'ages-4-7': {
    label: 'Crafts for 4 to 7 year olds',
    short: 'Ages 4 to 7',
    blurb: 'Cutting, folding, gluing and colouring. Easy paper crafts that little hands can mostly do on their own.',
    colour: 'teal',
  },
  'ages-8-11': {
    label: 'Crafts for 8 to 11 year olds',
    short: 'Ages 8 to 11',
    blurb: 'Origami, pop-ups and paper engineering for confident crafters who like a bit of a challenge.',
    colour: 'blue',
  },
  'teens-and-adults': {
    label: 'Paper crafts for teens and adults',
    short: 'Teens and grown-ups',
    blurb: 'Card making, quilling, origami and calming makes to do with a cup of tea.',
    colour: 'pink',
  },
};

/** Age groups a tutorial belongs to: the ones set in the CMS, or a sensible guess from its audience. */
export function ageGroupsOf(t: Tutorial): AgeGroup[] {
  if (t.data.ageGroups.length) return t.data.ageGroups;
  if (t.data.audience === 'adults') return ['teens-and-adults'];
  if (t.data.audience === 'family') return ['ages-4-7', 'ages-8-11'];
  return ['ages-4-7'];
}

export const occasionLabel: Record<(typeof OCCASIONS)[number], string> = {
  'any time': 'Any time',
  birthdays: 'Birthday',
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
  christmas: 'Christmas',
  easter: 'Easter',
  valentines: "Valentine's Day",
  'mothers day': "Mother's Day",
  'fathers day': "Father's Day",
  halloween: 'Halloween',
  weddings: 'Wedding',
  'rainy day': 'Rainy day',
  'back to school': 'Back to school',
};

export const occasionBlurb: Partial<Record<(typeof OCCASIONS)[number], string>> = {
  christmas: 'Paper decorations, handmade cards and gift ideas for Christmas, for children and grown-ups. Most use paper and card you already have.',
  birthdays: 'Handmade birthday cards and party makes that feel extra special, from pop-up cakes to quilled flowers.',
  'rainy day': 'Easy indoor paper crafts for wet weekends and school holidays. Most need only paper, scissors and glue.',
  'mothers day': "Handmade cards and paper flowers for Mother's Day (Mothering Sunday in the UK), for kids and grown-ups to make.",
  spring: 'Bright, fresh paper crafts for spring: flowers, rainbows and garlands.',
  weddings: 'Paper decorations and garlands for weddings and special days.',
  'back to school': 'Quick paper crafts and games for the start of term and the classroom.',
};

export const techniqueBlurb: Partial<Record<(typeof TECHNIQUES)[number], string>> = {
  origami: 'Step-by-step origami for beginners and beyond: cranes, fortune tellers, boxes and decorations, with clear folding diagrams.',
  quilling: 'Paper quilling for beginners: rolling, shaping and gluing strips of paper into flowers and designs for cards.',
  'card making': 'Handmade card ideas with step-by-step instructions, from simple layered cards to pop-ups.',
  'pop-up cards': 'How to make pop-up cards, with free printable templates and the simple cuts that make them work.',
  garlands: 'Paper garlands and bunting for parties, nurseries and festive decorations.',
  'paper cutting': 'Paper cutting crafts: snowflakes, chains and shapes with nothing but paper and scissors.',
  collage: 'Collage and paper plate crafts for little ones: tearing, sticking and colour.',
  'paper flowers': 'Paper flowers for cards, bouquets and decorations.',
};

/** Pages need at least this many tutorials to be indexed by search engines, so thin hubs don't hurt the site. */
export const HUB_MIN_TO_INDEX = 2;

/** Free printables that aren't tied to one tutorial (tutorial templates are listed from each tutorial). */
export const extraPrintables = [
  { file: '/printables/rainbow-colouring-sheet.pdf', title: 'Rainbow colouring sheet', kids: true },
  { file: '/printables/star-colouring-page.pdf', title: 'Super star colouring page', kids: true },
  { file: '/printables/paper-crown-template.pdf', title: 'Paper crown to colour and wear', kids: true },
];

/** A short, unique intro for each shop section, so the pages say more than the Etsy listings do. */
export const categoryIntro: Record<string, { text: string; links?: { href: string; label: string }[] }> = {
  Cards: {
    text: 'Handmade greetings cards by Kimberley, made with the same techniques as the tutorials: layered card, quilled flowers and pop-ups. Prefer to make your own? Every technique has a free step-by-step guide.',
    links: [
      { href: '/crafts/technique/card-making', label: 'Card making tutorials' },
      { href: '/tutorials/pop-up-birthday-card', label: 'Make a pop-up birthday card' },
    ],
  },
  'Hair Accessories': {
    text: 'Handmade hair bows, clips and scrunchies in bright, cheerful colours. Lovely for school, parties and gifts, and each one is made by hand in the UK.',
  },
  Shop: {
    text: 'Gifts, decorations and other handmade pieces from the Sparkle shop on Etsy.',
  },
};
