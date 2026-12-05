import fs from 'fs';
import path from 'path';
import { loadConfig, loadIdeas, saveIdeas, updateIdeaStatus } from './lib/config.mjs';
import { generateText } from './lib/text.mjs';
import { buildRecipePrompt, extractJson } from './lib/prompts.mjs';
import { validateRecipeDraft, generateSlug, attachImagePaths } from './lib/schema.mjs';
import { sanitizeDeep, validateHumanVoice } from './lib/text-cleanup.mjs';
import { generateRecipeImages } from './lib/recipe-images.mjs';
import {
  DRAFTS,
  ensureDirs,
  writeJson,
  ROOT,
} from './lib/paths.mjs';

// Titles of every recipe that exists or is on its way, so a new draft does not
// repeat one. This used to import src/data/recipes.ts, which plain Node cannot
// load, so the catch returned an empty list and the prompt never saw a title.
async function getExistingTitles() {
  const dirs = ['src/data/recipes/generated', 'content/published', 'content/scheduled', 'content/drafts'];
  const titles = new Set();
  for (const d of dirs) {
    const dir = path.join(ROOT, d);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      try {
        const t = readJsonSafe(path.join(dir, f)).title;
        if (t) titles.add(t);
      } catch {
        /* skip unreadable file */
      }
    }
  }
  return [...titles];
}

function readJsonSafe(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// kie.ai goes through stretches of HTTP 500 and 503 that last minutes. The
// guide generator learned to wait in November 2026; recipes retried at once,
// so a busy spell used up every attempt in seconds. Service errors now wait
// [30, 90, 180, 300] seconds and do not count as attempts.
const SERVICE_WAITS_S = [30, 90, 180, 300];

async function generateTextWithWaits(prompt, config, id) {
  for (let i = 0; ; i++) {
    try {
      return await generateText({ prompt, config });
    } catch (err) {
      if (i >= SERVICE_WAITS_S.length) throw err;
      console.warn(`  ⚠️  ${id}: ${err.message}. Waiting ${SERVICE_WAITS_S[i]}s.`);
      await sleep(SERVICE_WAITS_S[i] * 1000);
    }
  }
}

export async function cmdGenerate(countArg) {
  ensureDirs();
  const config = loadConfig();
  const ideasData = loadIdeas();
  const count = countArg ?? config.generation.batchSize ?? 3;

  const pending = ideasData.ideas
    .filter((i) => i.status === 'idea' && !i.slug)
    .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
    .slice(0, count);

  if (pending.length === 0) {
    console.log('No ideas with status "idea". Add rows to content/ideas.json');
    return;
  }

  const existingTitles = await getExistingTitles();
  console.log(`\n🤖 Generating ${pending.length} recipe draft(s)...\n`);

  for (const idea of pending) {
    const maxRetries = config.workflow?.maxRetries ?? config.generation?.maxRetries ?? 2;
    let attempt = 0;
    let succeeded = false;

    while (attempt <= maxRetries && !succeeded) {
      attempt++;
      try {
        if (attempt === 1) {
          updateIdeaStatus(ideasData, idea.id, 'generating');
          saveIdeas(ideasData);
        } else {
          console.log(`  🔁 Retry ${attempt - 1}/${maxRetries}...`);
        }

        const prompt = buildRecipePrompt(idea, config, existingTitles);
        if (attempt === 1) console.log(`→ ${idea.id}: ${idea.title}`);

        const raw = await generateTextWithWaits(prompt, config, idea.id);
        let parsed = sanitizeDeep(extractJson(raw));

        if (!parsed.slug) parsed.slug = generateSlug(parsed.title || idea.title);
        parsed.contentIdeaId = idea.id;
        attachImagePaths(parsed, config);

        const voiceErrors = validateHumanVoice(parsed);
        const { valid, errors, warnings } = validateRecipeDraft(parsed, config);
        const allErrors = [...errors, ...voiceErrors];
        if (warnings.length) warnings.forEach((w) => console.warn(`  ⚠️  ${w}`));
        if (!valid || voiceErrors.length) {
          if (attempt <= maxRetries) continue;
          console.error(`  ❌ Validation failed:`, allErrors.join('; '));
          updateIdeaStatus(ideasData, idea.id, 'failed', { error: allErrors.join('; ') });
          saveIdeas(ideasData);
          break;
        }

        // SKIP_IMAGES=1 writes the draft with image paths and prompts filled in
        // but no files generated, so the copy can be reviewed before paying for
        // three images per recipe. Re-running without the flag fills them in.
        if (process.env.SKIP_IMAGES === '1') {
          console.log('  ⏭️  SKIP_IMAGES=1 — text only, no images generated');
        } else {
          await generateRecipeImages(parsed, config);
        }

        writeJson(path.join(DRAFTS, `${idea.id}.json`), parsed);
        updateIdeaStatus(ideasData, idea.id, 'draft', { slug: parsed.slug });
        saveIdeas(ideasData);

        console.log(`  ✅ Draft saved: content/drafts/${idea.id}.json`);
        existingTitles.push(parsed.title);
        succeeded = true;

        await sleep(config.generation.delayBetweenMs ?? 2000);
      } catch (err) {
        if (attempt <= maxRetries) continue;
        console.error(`  ❌ ${idea.id} failed:`, err.message);
        updateIdeaStatus(ideasData, idea.id, 'failed', { error: err.message });
        saveIdeas(ideasData);
      }
    }
  }

  console.log('\nDone. Next: npm run content:run (auto approve+schedule) or content:approve + content:schedule\n');
}
