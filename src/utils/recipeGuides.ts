import { guides, loadAllGeneratedGuides, type GuideMeta } from '../data/guides';

/**
 * Guides to show on a recipe page.
 *
 * Until December 2026 recipe pages linked to other recipes and tags only, so
 * the ~70 guides were reachable from the guide index and from each other but
 * not from the ~300 recipe pages, where most visits land. Each recipe now
 * links to three guides that help with that recipe, picked in this order:
 *
 * 1. Guides that already link to this recipe (relatedLinks or a collection),
 *    so the link goes both ways.
 * 2. The guide for the recipe's diet (keto, vegan, gluten-free...).
 * 3. Guides about a technique or ingredient the recipe uses (ganache, cream
 *    cheese frosting, a filling, tea or coffee...).
 * 4. General guides, spread evenly across recipes so none is left out.
 *
 * Only live guides are in `guides`, so a rule that names a guide that is not
 * published yet simply matches nothing until it is.
 */

type RecipeLike = {
  slug: string;
  title: string;
  category: string;
  description?: string;
  shortDescription?: string;
  ingredients?: string[];
};

const DIET_GUIDES: Record<string, RegExp> = {
  keto: /keto|almond-flour-vs-coconut-flour|low-sugar/,
  vegan: /vegan/,
  'gluten-free': /gluten-free/,
  'dairy-free': /dairy-free|milk-alternatives/,
  'nut-free': /nut-free|allergen-safe/,
};

// Recipe text pattern -> guide slug pattern. Most specific first.
const TOPIC_GUIDES: [RegExp, RegExp][] = [
  [/cookie dough/i, /heat-treat-flour/],
  [/tres leches|soak|syrup/i, /soak/],
  [/meringue/i, /meringue/],
  [/matcha/i, /matcha/],
  [/ganache/i, /ganache/],
  [/cream cheese/i, /cream-cheese-frosting/],
  [/whipped cream|mascarpone/i, /whipped-cream/],
  [/caramel|dulce de leche|toffee/i, /caramel/],
  [/\b(lemon|lime|key lime|orange|citrus)\b/i, /lemon-flavor/],
  [/brown butter|browned butter/i, /brown-butter/],
  [/earl grey|chai|\btea\b|coffee|espresso/i, /infuse/],
  [/fill(ing|ed)?\b|\bcore\b|curd/i, /fill-cupcakes/],
  [/edible flower|rose petal|lavender|pansy/i, /edible-flowers/],
  [/chocolate (shard|curl|bark|decoration)|peppermint bark/i, /chocolate-decorations/],
  [/sprinkle|sanding sugar|sugar pearl/i, /sprinkles/],
  [/fresh (strawberr|raspberr|blueberr|fruit)|berry garnish/i, /fresh-fruit/],
  [/cocoa/i, /cocoa-powder/],
  [/buttermilk|sour cream|yogurt/i, /sour-cream|buttermilk/],
  [/vanilla bean|vanilla paste/i, /vanilla/],
];

const DAIRY_GUIDES = /cream-cheese|whipped-cream|ganache/;

// Evergreen guides that help with almost any recipe.
const GENERAL = /troubleshooting|doneness|storage|pipe-the-perfect|how-much-frosting|why-are-my-cupcakes-dry|room-temperature|measure-ingredients|cream-butter|fill-cupcake-liners|cool-cupcakes|flat-top/;

const guideBySlug = new Map(guides.map((g) => [g.slug, g]));

// recipe slug -> guide slugs that link to it
const linkedFrom = new Map<string, string[]>();
for (const g of loadAllGeneratedGuides()) {
  if (!guideBySlug.has(g.slug)) continue;
  const targets = new Set<string>();
  for (const l of g.relatedLinks ?? []) {
    const m = l.href?.match(/^\/recipe\/([^/?#]+)/);
    if (m) targets.add(m[1]);
  }
  for (const c of g.collection ?? []) targets.add(c.slug);
  for (const t of targets) linkedFrom.set(t, [...(linkedFrom.get(t) ?? []), g.slug]);
}

const sortedGuides = [...guides].sort((a, b) => a.slug.localeCompare(b.slug));
const generalGuides = sortedGuides.filter((g) => GENERAL.test(g.slug));

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Rotate a list by the recipe's hash so links spread evenly across guides. */
function rotate<T>(list: T[], seed: string): T[] {
  if (list.length < 2) return list;
  const at = hash(seed) % list.length;
  return [...list.slice(at), ...list.slice(0, at)];
}

export function guidesForRecipe(recipe: RecipeLike, want = 3): GuideMeta[] {
  const picked: GuideMeta[] = [];
  const add = (g?: GuideMeta) => {
    if (g && picked.length < want && !picked.some((p) => p.slug === g.slug)) picked.push(g);
  };

  for (const slug of rotate(linkedFrom.get(recipe.slug) ?? [], recipe.slug).slice(0, 2)) add(guideBySlug.get(slug));

  const diet = DIET_GUIDES[recipe.category];
  if (diet) add(rotate(sortedGuides.filter((g) => diet.test(g.slug)), recipe.slug)[0]);

  const text = [recipe.title, recipe.shortDescription, recipe.description, ...(recipe.ingredients ?? [])]
    .filter(Boolean)
    .join(' ');
  const plantBased = recipe.category === 'vegan' || recipe.category === 'dairy-free';
  for (const [inRecipe, guideSlug] of TOPIC_GUIDES) {
    if (picked.length >= want) break;
    if (!inRecipe.test(text)) continue;
    // Those guides use dairy; a vegan "cream cheese" frosting is a different job.
    if (plantBased && DAIRY_GUIDES.test(guideSlug.source)) continue;
    add(rotate(sortedGuides.filter((g) => guideSlug.test(g.slug)), recipe.slug)[0]);
  }

  // Step through the general list in wide strides so one page's picks are not
  // neighbours in the list (which put the same trio on many pages).
  const n = generalGuides.length;
  const stride = Math.max(1, Math.floor(n / want));
  for (let i = 0, at = hash(recipe.slug) % Math.max(n, 1); i < n && picked.length < want; i++) {
    add(generalGuides[(at + i * stride + Math.floor((i * stride) / n)) % n]);
  }
  return picked;
}
