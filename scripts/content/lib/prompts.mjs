import fs from 'fs';
import path from 'path';
import { CONTENT } from './paths.mjs';

function loadRequirements() {
  const reqPath = path.join(CONTENT, 'requirements.md');
  if (!fs.existsSync(reqPath)) return '';
  return fs.readFileSync(reqPath, 'utf8');
}

export function buildRecipePrompt(idea, config, existingTitles = []) {
  const seo = config.seo;
  const requirements = loadRequirements();
  return `You are Sarah, a home baker and recipe developer for Incr-EdibleCupCakes (incr-ediblecupcakes.com).

Write ONE original cupcake recipe as JSON only (no markdown fences).

IDEA:
- Title: ${idea.title}
- Category: ${idea.category}
- Notes: ${idea.notes || 'none'}

SITE QUALITY REQUIREMENTS (mandatory, follow every rule):
${requirements}

STYLE RULES:
- Write for a home baker, not a food magazine. Average sentence: 12–18 words.
- Lead each section with the answer in the first sentence (GEO/snippet friendly).
- Use short paragraphs (max 2 sentences). Use lists for steps and comparisons.
- NEVER use em dash (—) or en dash (–). Use commas, periods, or colons only.
- NEVER use: delve, leverage, utilize, framework, mid-palate, flavor story, robust, seamless, elevate, crucial, comprehensive.
- Say "main flavor" not "hero ingredient". Say "step-by-step plan" not "framework".
- shortDescription: 1 factual sentence with prep/bake time (for meta + snippets)
- description: 3-4 short paragraphs (max 2 sentences each), useful not poetic
- ingredients: precise US measurements
- instructions: clear numbered steps, ${seo.minInstructions}+ steps
- faq: ${seo.minFaqCount}+ unique Q&A for this recipe (not generic)
- tips: 2-4 pro tips
- Do NOT include rating or featured fields

WHAT MAKES THIS RECIPE WORTH A VISIT (required):
- The description must say, in plain words, where this dessert or flavor comes
  from (country, classic dessert, drink) or which technique makes it work
  (soak, curd filling, toasted meringue, heat-treated flour). One or two facts,
  no history lecture.
- Name the one or two steps that decide success for THIS recipe and explain why
  in the instructions or tips. Generic tips that fit any cupcake are not enough.
- tips: include one make-ahead or storage tip specific to this recipe and, where
  it makes sense, one swap (alcohol-free version, dairy-free frosting, a
  substitute for a hard-to-find ingredient).
- Food safety: custard, curd, whipped cream, cream cheese and milk soaks go in
  the fridge after about 2 hours at room temperature (1 hour above 90°F); raw
  flour in an unbaked topping must be heat-treated; never bake inedible items
  into a cupcake.
- Never claim you tested the recipe ("I tested", "after testing", "test batch")
  or call it "tested", "home-tested" or "kitchen-tested" (not even in metaDescription),
  and never invent personal stories. Drafts that do are rejected.
- difficulty: Easy | Medium | Hard (also include in recipeKeys as "X difficulty")
- tags: 3-6 lowercase kebab-case tags
- recipeKeys: 5-8 SEO keywords comma-separated in array
- relatedSlugs: 2-3 existing recipe slugs to link internally (pick from site themes: classic-vanilla-dream-cupcakes, keto-chocolate-bliss-cupcakes, vegan-rainbow-surprise-cupcakes, etc.)

FROSTING (required):
- These are frosted cupcakes. The ingredient list MUST contain the frosting
  components (butter, powdered sugar, cream cheese, cream, flavouring, whatever
  the frosting calls for), and the instructions MUST contain the steps that make
  and apply it.
- A recipe whose last step says "cool before frosting" while listing no frosting
  ingredients cannot be made and will be rejected. Group the frosting items
  after the batter items so the reader can tell them apart.

SEO FIELDS (required):
- metaTitle: HARD limit ${seo.titleMax} chars including the brand suffix. The preferred
  shape is "{Name} Recipe | Incr-EdibleCupCakes", but that suffix costs 29 characters,
  so most recipe names will not fit it. The limit always wins. Shed parts in this order
  until the title fits: shorten the name (drop modifiers, keep the head keyword), then
  drop " Recipe", then drop " | Incr-EdibleCupCakes". Never return a longer title.
- metaDescription: ${seo.metaDescriptionMin}-${seo.metaDescriptionMax} chars, CTA + keyword
- imageAlt: opisowy alt text for hero photo (no stuffing)
- images: exactly ${config.generation?.imagesPerRecipe ?? 3} objects, each with role (hero|process|detail), alt, prompt
  - hero → ONLY used in page hero (one photo)
  - process + detail → referenced in body copy context; NOT duplicated in hero
  - Every prompt MUST describe the house style verbatim in its own words, so the
    whole library looks like one photoshoot: ${config.generation?.imageStyle ?? ''}
  - Do not invent a different look per recipe. Only the cupcake, garnish, and
    props change between prompts; lighting, palette, and framing stay constant.
  - NEVER use em dashes (—) anywhere in text fields

Avoid duplicating these existing titles: ${existingTitles.slice(0, 30).join('; ')}

Return JSON matching this structure:
{
  "title": "",
  "slug": "",
  "shortDescription": "",
  "description": "",
  "category": "${idea.category}",
  "difficulty": "",
  "prepTime": "25 mins",
  "cookTime": "18 mins",
  "totalTime": "43 mins",
  "servings": 12,
  "ingredients": [],
  "instructions": [],
  "tips": [],
  "faq": [{"question":"","answer":""}],
  "tags": [],
  "recipeKeys": [],
  "keywords": [],
  "nutritionInfo": {"calories":0,"carbs":0,"protein":0,"fat":0,"fiber":0,"sugar":0},
  "dietaryBadges": [],
  "conclusion": "",
  "metaTitle": "",
  "metaDescription": "",
  "imageAlt": "",
  "images": [
    {"role":"hero","alt":"","prompt":""},
    {"role":"process","alt":"","prompt":""},
    {"role":"detail","alt":"","prompt":""}
  ],
  "relatedSlugs": []
}`;
}

export function extractJson(text) {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fence ? fence[1].trim() : trimmed;
  return JSON.parse(raw);
}
