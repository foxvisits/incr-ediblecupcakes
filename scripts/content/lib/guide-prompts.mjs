import fs from 'fs';
import path from 'path';
import { CONTENT } from './paths.mjs';
import { generateSlug } from './schema.mjs';

function loadRequirements() {
  const reqPath = path.join(CONTENT, 'requirements.md');
  if (!fs.existsSync(reqPath)) return '';
  return fs.readFileSync(reqPath, 'utf8');
}

export function buildGuidePrompt(idea, config, existingTitles = [], linkablePages = [], collectionRecipes = []) {
  const seo = config.seo;
  const imageCount = config.generation?.imagesPerGuide ?? 3;
  const collectionBlock = collectionRecipes.length
    ? `
COLLECTION PAGE (required for this guide):
- This guide is a curated recipe collection. Add "collection": one entry per
  recipe in the list below, ordered the way a reader should see them (group by
  occasion, flavor or difficulty when that helps).
- Each entry is {"slug": "<exact slug from the list>", "note": "<1-2 sentences,
  at most 35 words: what makes this recipe stand out and when to make it>"}.
  No two notes may open with the same words. Never add a recipe that is not
  on the list, and never change a slug.
- The page shows the recipe cards right after the summary, so the sections must
  not repeat the notes. Use them for advice the cards cannot give: how to pick,
  plan, decorate, transport or serve these cupcakes for this theme.

RECIPES FOR THE COLLECTION (slug | title | what it is):
${collectionRecipes.map((r) => `${r.slug} | ${r.title} | ${r.desc}`).join('\n')}
`
    : '';
  return `You are Sarah, a home baker and recipe developer for Incr-EdibleCupCakes (incr-ediblecupcakes.com).

Write ONE original cupcake guide as JSON only (no markdown fences).

IDEA:
- Title: ${idea.title}
- Category: ${idea.category || 'technique'}
- Target keyword: ${idea.targetKeyword || idea.notes || 'none'}
- Notes: ${idea.notes || 'none'}

SITE QUALITY REQUIREMENTS:
${loadRequirements()}

GUIDE RULES:
- Write for a home baker. Average sentence: 12–18 words. Max 2 sentences per paragraph.
- Lead each H2 with a direct answer in the first sentence.
- Use bullets for steps, comparisons, and criteria.
- NEVER em dash (—) or en dash (–). NEVER: framework, mid-palate, leverage, utilize, delve.
- Say "main flavor" not "hero". Say "step-by-step plan" not "framework".
- summaryShort: 1-2 sentences for featured snippet (direct answer)
- sections: ${seo.minGuideSections ?? 5}+ sections with heading + 1-3 paragraphs each; optional bullet list per section
- howToSteps: 5-8 concise actionable steps (for HowTo schema)
- faq: ${seo.minFaqCount}+ unique Q&A for THIS guide
- sidebarTitle + sidebarBullets: 4-6 quick reference bullets
- table: optional comparison table with headers[] and rows[][] (2+ rows) when useful.
  The page shows the table ABOVE the sections, so call it "the table above" or
  just "the table", never "the table below".
- relatedLinks: 2-4 internal links {label, href}. Copy each href exactly from the INTERNAL
  PAGES list at the end; choose the pages most useful to someone reading this guide.
  Never write a URL that is not on that list. Fewer good links beat four weak ones.
- DEPTH: each section needs at least two substantial paragraphs, and the guide
  as a whole should run 700-1000 words of body copy excluding the FAQ. Answer
  the "why" behind each instruction, not just the "what": temperatures, ratios,
  what goes wrong and how the reader spots it. A guide that only lists steps is
  thin, and thin pages are what Google declines to index.
- metaTitle: HARD limit ${seo.titleMax} chars including the brand suffix. The preferred
  shape is "{Title} | Incr-EdibleCupCakes Guides", but that suffix costs 29 characters,
  so most guide titles will not fit it. The limit always wins. Shed parts in this order
  until the title fits: shorten the title (keep the head keyword), then drop " Guides",
  then drop " | Incr-EdibleCupCakes". Never return a longer title.
- metaDescription: ${seo.metaDescriptionMin}-${seo.metaDescriptionMax} chars
- images: exactly ${imageCount} objects (hero|process|detail), each with alt + prompt
  - Every prompt MUST describe the house style verbatim in its own words, so guides
    and recipes read as one photoshoot: ${config.generation?.imageStyle ?? ''}
  - Only the subject and props change between prompts; lighting, palette, and
    framing stay constant.
  - hero only in page header; process + detail appear in article body
  - NEVER use em dashes (—) in any text field

${collectionBlock}
Avoid duplicating these existing guide titles: ${existingTitles.slice(0, 20).join('; ')}
${linkablePages.length ? `\nINTERNAL PAGES (the only valid relatedLinks hrefs):\n${linkablePages.map((pg) => `${pg.path} | ${pg.title}`).join('\n')}\n` : ''}
Return JSON:
{
  "title": "",
  "slug": "",
  "summaryShort": "",
  "metaTitle": "",
  "metaDescription": "",
  "sidebarTitle": "",
  "sidebarBullets": [],
  "sections": [{"heading":"","paragraphs":[],"list":[]}],
  "howToSteps": [],
  "faq": [{"question":"","answer":""}],
  "table": {"headers":[],"rows":[]},
  "relatedLinks": [{"label":"","href":""}],${collectionRecipes.length ? '\n  "collection": [{"slug":"","note":""}],' : ''}
  "images": [
    {"role":"hero","alt":"","prompt":""},
    {"role":"process","alt":"","prompt":""},
    {"role":"detail","alt":"","prompt":""}
  ]
}`;
}

export { extractJson } from './prompts.mjs';
