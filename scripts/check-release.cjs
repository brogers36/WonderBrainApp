'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {APP_FILES, stampWorker} = require('./prepare-release.cjs');

const ROOT = path.resolve(__dirname, '..');
const errors = [];
const warnings = [];
const fail = message => errors.push(message);
const warn = message => warnings.push(message);
const read = name => fs.readFileSync(path.join(ROOT, name));
const readText = name => read(name).toString('utf8');

function evaluateArray(source, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = source.match(new RegExp(`const ${escaped} = (\\[[\\s\\S]*?\\]);`));
  if (!match) throw new Error(`Could not find ${name} in index.html`);
  return vm.runInNewContext(`(${match[1]})`, Object.create(null), {timeout: 2000});
}

function checkEntries(entries, label, extraIds = []) {
  if (!Array.isArray(entries) || !entries.length) { fail(`${label}: no entries found`); return; }
  const ids = new Set();
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') { fail(`${label}: entry is not an object`); continue; }
    const id = entry.id || '(missing id)';
    if (typeof entry.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)) fail(`${label} ${id}: invalid id`);
    if (ids.has(entry.id)) fail(`${label} ${id}: duplicate id`);
    ids.add(entry.id);
    for (const field of ['subject', 'title', 'hook', 'tryIt']) {
      if (typeof entry[field] !== 'string' || !entry[field].trim()) fail(`${label} ${id}: missing ${field}`);
    }
    if (!Array.isArray(entry.body) || entry.body.length < 1 || entry.body.some(p => typeof p !== 'string' || !p.trim())) fail(`${label} ${id}: body must be a non-empty list of paragraphs`);
    if (!Array.isArray(entry.sources) || entry.sources.length < 1) fail(`${label} ${id}: needs at least one source`);
    for (const source of entry.sources || []) {
      if (!source || typeof source.label !== 'string' || !source.label.trim()) fail(`${label} ${id}: source label missing`);
      let url;
      try { url = new URL(source.url); } catch { fail(`${label} ${id}: invalid source URL ${source.url}`); continue; }
      if (url.protocol !== 'https:') fail(`${label} ${id}: source must use https: ${source.url}`);
      if (source.date !== undefined && (typeof source.date !== 'string' || !source.date.trim())) fail(`${label} ${id}: invalid source date`);
    }
  }
  const validIds = new Set([...ids, ...extraIds]);
  for (const entry of entries) {
    if (!Array.isArray(entry.links) || entry.links.length < 15) { fail(`${label} ${entry.id}: needs at least 15 links`); continue; }
    if (new Set(entry.links).size !== entry.links.length) fail(`${label} ${entry.id}: links must be unique`);
    for (const link of entry.links) {
      if (link === entry.id) fail(`${label} ${entry.id}: links to itself`);
      else if (!validIds.has(link)) fail(`${label} ${entry.id}: unknown link ${link}`);
    }
  }
}

function readPngSize(buffer) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buffer.length < 24 || !signature.every((byte, i) => buffer[i] === byte)) return null;
  return {width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20)};
}

function checkStatic() {
  for (const file of [...APP_FILES, 'sw.js', 'scripts/prepare-release.cjs']) {
    if (!fs.existsSync(path.join(ROOT, file))) fail(`Missing required file: ${file}`);
  }
  if (errors.length) return;

  const html = readText('index.html');
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (!match[1].trim()) continue;
    try { new vm.Script(match[1], {filename: 'index.html inline script'}); }
    catch (error) { fail(`Inline script syntax error: ${error.message}`); }
  }
  if (!/<script(?:\s[^>]*)?>[\s\S]*?const KNOWLEDGE =/.test(html)) fail('index.html does not contain the app script');

  let knowledge, sharkKnowledge, families, featuredIds, guidedPaths;
  try {
    knowledge = evaluateArray(html, 'KNOWLEDGE');
    sharkKnowledge = evaluateArray(html, 'SHARK_KNOWLEDGE');
    families = evaluateArray(html, 'families');
    featuredIds = evaluateArray(html, 'featuredIds');
    guidedPaths = evaluateArray(html, 'GUIDED_PATHS');
  } catch (error) { fail(error.message); return; }
  checkEntries(knowledge, 'KNOWLEDGE', sharkKnowledge.map(entry => entry.id));
  checkEntries(sharkKnowledge, 'SHARK_KNOWLEDGE', knowledge.map(entry => entry.id));
  const all = [...knowledge, ...sharkKnowledge];
  const ids = new Set(all.map(entry => entry.id));
  const subjects = new Set(all.map(entry => entry.subject));

  const familySubjects = new Set();
  for (const family of families) {
    if (!family || !family.id || !family.label || !Array.isArray(family.subjects) || !family.subjects.length) { fail('families: invalid family entry'); continue; }
    for (const subject of family.subjects) {
      if (familySubjects.has(subject)) fail(`families: ${subject} appears in more than one family`);
      familySubjects.add(subject);
      if (!subjects.has(subject)) fail(`families: ${subject} has no discoveries`);
    }
  }
  for (const subject of subjects) if (!familySubjects.has(subject)) fail(`families: subject ${subject} is not in a family`);
  for (const id of featuredIds) if (!ids.has(id)) fail(`featuredIds: unknown discovery ${id}`);
  if (!Array.isArray(guidedPaths) || guidedPaths.length < 6) fail('GUIDED_PATHS: needs at least six paths');
  const pathIds = new Set();
  for (const path of guidedPaths || []) {
    const pathLabel = path?.id || '(missing id)';
    if (typeof path?.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path.id)) fail(`GUIDED_PATHS ${pathLabel}: invalid id`);
    if (pathIds.has(path?.id)) fail(`GUIDED_PATHS ${pathLabel}: duplicate id`);
    pathIds.add(path?.id);
    for (const field of ['title', 'eyebrow', 'summary']) if (typeof path?.[field] !== 'string' || !path[field].trim()) fail(`GUIDED_PATHS ${pathLabel}: missing ${field}`);
    if (!Array.isArray(path?.steps) || path.steps.length < 6 || path.steps.length > 8) fail(`GUIDED_PATHS ${pathLabel}: steps must contain 6 to 8 discoveries`);
    for (const step of path?.steps || []) {
      if (!step || !ids.has(step.id)) fail(`GUIDED_PATHS ${pathLabel}: unknown discovery ${step?.id}`);
      if (typeof step?.why !== 'string' || !step.why.trim()) fail(`GUIDED_PATHS ${pathLabel}: step ${step?.id} needs a reason`);
    }
    for (const field of ['title', 'prompt', 'hint']) if (typeof path?.activity?.[field] !== 'string' || !path.activity[field].trim()) fail(`GUIDED_PATHS ${pathLabel}: activity needs ${field}`);
  }
  if (new Set(featuredIds).size !== featuredIds.length) fail('featuredIds: duplicate id');
  if (new Set(sharkKnowledge.map(entry => entry.id)).size !== sharkKnowledge.length) fail('SHARK_KNOWLEDGE: duplicate id');
  for (const entry of sharkKnowledge) if (!entry.group) fail(`SHARK_KNOWLEDGE ${entry.id}: missing group`);
  if (all.length !== ids.size) fail('Discovery ids are not unique across KNOWLEDGE and SHARK_KNOWLEDGE');
  for (const entry of all) {
    if (!entry.body || entry.body.length < 2) warn(`${entry.id}: has only one body paragraph`);
    if (entry.sources.length > 3) warn(`${entry.id}: more than three sources`);
  }

  const manifest = JSON.parse(readText('manifest.webmanifest'));
  if (manifest.id !== './' || manifest.start_url !== './' || manifest.scope !== './') fail('manifest.webmanifest must preserve id, start_url, and scope as "./"');
  if (!/^\s*\.\/?$/.test(manifest.start_url)) fail('manifest start_url changed');
  if (manifest.name !== 'WonderBrain') fail('manifest name changed');
  for (const icon of manifest.icons || []) {
    const file = path.join(ROOT, icon.src);
    if (!fs.existsSync(file)) { fail(`Missing icon: ${icon.src}`); continue; }
    const size = readPngSize(fs.readFileSync(file));
    if (!size) { fail(`Icon is not a valid PNG: ${icon.src}`); continue; }
    const expected = (icon.sizes || '').split(/\s+/).filter(Boolean);
    if (expected.length && !expected.includes(`${size.width}x${size.height}`)) fail(`${icon.src}: PNG is ${size.width}x${size.height}, manifest says ${icon.sizes}`);
  }

  const sw = readText('sw.js');
  const swAssets = [...sw.matchAll(/path:\s*'\.\/([^']+)'/g)].map(match => match[1]);
  for (const required of ['index.html', 'manifest.webmanifest', ...(manifest.icons || []).map(icon => icon.src.replace(/^\.\//, ''))]) {
    if (!swAssets.includes(required)) fail(`sw.js offline file list is missing ${required}`);
  }
  for (const asset of swAssets) if (!fs.existsSync(path.join(ROOT, asset))) fail(`sw.js lists missing file ${asset}`);
  try {
    const inputs = APP_FILES.map(name => [name, read(name)]);
    const {version, worker} = stampWorker(sw, inputs);
    if (worker !== sw) fail(`sw.js is out of date. Run node scripts/prepare-release.cjs (expected VERSION ${version}).`);
  } catch (error) { fail(`Could not validate sw.js: ${error.message}`); }

  const previewPath = path.join(ROOT, 'preview-v4.html');
  if (fs.existsSync(previewPath)) {
    const preview = readFileSafe(previewPath);
    if (/coming in full version/i.test(preview)) fail('preview-v4.html still exposes unfinished preview text');
    if (!/name="robots" content="noindex"/i.test(preview) || !/http-equiv="refresh"/i.test(preview)) fail('preview-v4.html must redirect to the main app and be marked noindex');
  }

}

function readFileSafe(file) { return fs.readFileSync(file, 'utf8'); }

function collectLinks() {
  const html = readText('index.html');
  const knowledge = evaluateArray(html, 'KNOWLEDGE');
  const sharkKnowledge = evaluateArray(html, 'SHARK_KNOWLEDGE');
  const urls = new Map();
  for (const entry of [...knowledge, ...sharkKnowledge]) {
    for (const source of entry.sources || []) {
      const record = urls.get(source.url) || {url: source.url, usedBy: []};
      record.usedBy.push(entry.id);
      if (source.date && !record.date) record.date = source.date;
      urls.set(source.url, record);
    }
  }
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(match => match[1]).join('\n');
  for (const match of scripts.matchAll(/source\s*:\s*['"](https:\/\/[^'"]+)['"]/g)) {
    const url = match[1];
    if (!urls.has(url)) urls.set(url, {url, usedBy: ['timeline game']});
  }
  return [...urls.values()];
}

function checkStatus(status, record, result) {
  if (status >= 200 && status < 400) return 'ok';
  if ([401, 403, 429].includes(status)) return 'blocked';
  if (status >= 400) { result.problem = `HTTP ${status}`; return 'error'; }
  return 'error';
}

async function checkLinks() {
  const links = collectLinks();
  if (!links.length) { fail('No source links found'); return; }
  const userAgent = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 WonderBrain link check';
  const results = [];
  let next = 0;
  async function checkOne(link) {
    const result = {url: link.url, usedBy: link.usedBy, attempts: 0, status: null};
    for (let attempt = 0; attempt < 3; attempt++) {
      result.attempts++;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(link.url, {redirect: 'follow', signal: controller.signal, headers: {'user-agent': userAgent, 'accept': 'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8'}});
        clearTimeout(timer);
        result.status = response.status;
        result.finalUrl = response.url;
        const kind = checkStatus(response.status, link, result);
        if (kind === 'ok') { result.kind = 'ok'; return result; }
        if (kind === 'blocked') { result.kind = 'blocked'; return result; }
        if (response.status < 500 || attempt === 2) { result.kind = 'error'; return result; }
      } catch (error) {
        clearTimeout(timer);
        result.status = null;
        result.networkError = String(error.cause?.code || error.name || error).slice(0, 80);
        if (attempt === 2) { result.kind = 'unreachable'; return result; }
      }
      await new Promise(resolve => setTimeout(resolve, 1200 * (attempt + 1)));
    }
    return result;
  }
  await Promise.all(Array.from({length: 4}, async () => {
    while (next < links.length) results.push(await checkOne(links[next++]));
  }));
  results.sort((a, b) => a.url.localeCompare(b.url));
  const groups = {ok: [], blocked: [], error: [], unreachable: []};
  for (const result of results) groups[result.kind]?.push(result);
  console.log(`Link check: ${results.length} checked — ${groups.ok.length} reachable, ${groups.blocked.length} blocked by bot protection, ${groups.unreachable.length} timed out/unreachable, ${groups.error.length} broken.`);
  for (const result of groups.blocked) console.log(`  BLOCKED (warning): ${result.url} — HTTP ${result.status}`);
  for (const result of groups.unreachable) warn(`Unreachable: ${result.url} (${result.networkError || 'timeout'})`);
  for (const result of groups.error) fail(`Broken link: ${result.url} (${result.problem || (result.status ? 'HTTP ' + result.status : result.networkError)})`);
  if (groups.error.length) console.log(`Broken links: ${groups.error.length} (see errors above).`);
}

async function main() {
  const linkMode = process.argv.includes('--links');
  checkStatic();
  if (linkMode) await checkLinks();
  for (const warning of warnings) console.log(`WARNING: ${warning}`);
  for (const error of errors) console.log(`ERROR: ${error}`);
  if (errors.length) {
    console.log(`\nRelease checks failed with ${errors.length} error${errors.length === 1 ? '' : 's'}.`);
    process.exitCode = 1;
    return;
  }
  console.log(`\nRelease checks passed${warnings.length ? ` with ${warnings.length} warning${warnings.length === 1 ? '' : 's'}` : ''}.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
