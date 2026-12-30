#!/usr/bin/env node
/**
 * Kuhteeuh Imagery — Architecture & Codacy Quality Guardrail
 *
 * Enforces strict repository organization and clean-code rules:
 *  1. Lowercase kebab-case filenames under assets/, data/, and scripts/
 *  2. Strict directory placement (CSS -> assets/css, JS -> assets/js, images -> assets/images)
 *  3. Image size cap (<= 300 KB per committed image; blocks accidental RAW commits)
 *  4. Zero inline <script> blocks in HTML pages
 *  5. Codacy/security JS checks: zero innerHTML/outerHTML/eval/new Function/var in assets/js/
 *  6. Valid JSON in data/*.json and relative path integrity in index.html & data/*.json
 *  7. Module line-count budget (<= 450 lines soft warning)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_IMAGE_BYTES = 300 * 1024;
const LINE_BUDGET = 450;
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)?$/;

let errors = 0;
let warnings = 0;

function fail(msg) {
  errors += 1;
  console.error(`  [ERROR] ${msg}`);
}

function warn(msg) {
  warnings += 1;
  console.warn(`  [WARN]  ${msg}`);
}

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) {
    return results;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function relPath(full) {
  return path.relative(ROOT, full).replace(/\\/g, '/');
}

function checkNamingAndPlacement() {
  for (const dirName of ['assets', 'data', 'scripts']) {
    const files = walkFiles(path.join(ROOT, dirName));
    for (const file of files) {
      const rel = relPath(file);
      const base = path.basename(file);
      if (!KEBAB_RE.test(base)) {
        fail(`${rel}: filename must be lowercase kebab-case (no spaces or uppercase)`);
      }
      const ext = path.extname(base);
      if (ext === '.css' && !rel.startsWith('assets/css/')) {
        fail(`${rel}: CSS files must live inside assets/css/`);
      }
      if (ext === '.js' && !rel.startsWith('assets/js/')) {
        fail(`${rel}: browser JS modules must live inside assets/js/`);
      }
      if (['.webp', '.jpg', '.jpeg', '.png', '.avif', '.svg'].includes(ext)) {
        if (!rel.startsWith('assets/images/')) {
          fail(`${rel}: image files must live inside assets/images/`);
        }
        const size = fs.statSync(file).size;
        if (size > MAX_IMAGE_BYTES) {
          fail(`${rel}: image is ${Math.round(size / 1024)} KB (exceeds ${MAX_IMAGE_BYTES / 1024} KB limit; optimize before committing)`);
        }
      }
    }
  }
}

function checkHtmlIntegrity() {
  const htmlPath = path.join(ROOT, 'index.html');
  if (!fs.existsSync(htmlPath)) {
    fail('Missing root index.html');
    return;
  }
  const html = fs.readFileSync(htmlPath, 'utf8');
  const scriptMatches = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (const match of scriptMatches) {
    const attrs = match[1] || '';
    const body = (match[2] || '').trim();
    if (!/\bsrc\s*=/i.test(attrs) && body.length > 0) {
      fail('index.html: inline <script> blocks are forbidden; move logic to assets/js/');
    }
  }

  const assetRefs = [...html.matchAll(/(?:src|href|srcset)="(assets\/[^"]+)"/g)].map((m) => m[1]);
  for (const ref of assetRefs) {
    if (!fs.existsSync(path.join(ROOT, ref))) {
      fail(`index.html: broken relative asset path "${ref}"`);
    }
  }

  if (html.includes('california destinations')) {
    fail('index.html: marquee still contains deprecated "california destinations" text');
  }
}

function checkJsModules() {
  const jsFiles = walkFiles(path.join(ROOT, 'assets/js')).filter((f) => f.endsWith('.js'));
  const forbidden = [
    { re: /\.innerHTML\s*=/, label: 'innerHTML assignment (DOM XSS risk)' },
    { re: /\.outerHTML\s*=/, label: 'outerHTML assignment (DOM XSS risk)' },
    { re: /\bdocument\.write\s*\(/, label: 'document.write()' },
    { re: /\beval\s*\(/, label: 'eval()' },
    { re: /\bnew\s+Function\s*\(/, label: 'new Function()' },
    { re: /^\s*var\s+/m, label: 'var declaration (use const/let)' }
  ];

  for (const file of jsFiles) {
    const rel = relPath(file);
    const code = fs.readFileSync(file, 'utf8');
    const lines = code.split(/\r?\n/).length;
    if (lines > LINE_BUDGET) {
      warn(`${rel}: ${lines} lines exceeds soft module budget (${LINE_BUDGET})`);
    }
    for (const rule of forbidden) {
      if (rule.re.test(code)) {
        fail(`${rel}: forbidden pattern detected — ${rule.label}`);
      }
    }
  }
}

function checkDataJson() {
  const dataFiles = walkFiles(path.join(ROOT, 'data')).filter((f) => f.endsWith('.json'));
  for (const file of dataFiles) {
    const rel = relPath(file);
    try {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (rel === 'data/featured-images.json') {
        if (!Array.isArray(parsed) || parsed.length !== 8) {
          fail(`${rel}: expected exactly 8 featured image slots (3-2-3 layout)`);
        }
        for (const item of parsed) {
          if (!fs.existsSync(path.join(ROOT, item.img))) {
            fail(`${rel}: broken image path "${item.img}"`);
          }
        }
      }
    } catch (err) {
      fail(`${rel}: invalid JSON (${err.message})`);
    }
  }
}

console.log('Kuhteeuh Imagery Architecture Guardrail (scripts/lint-architecture.mjs)');
console.log('---------------------------------------------------------------------');
checkNamingAndPlacement();
checkHtmlIntegrity();
checkJsModules();
checkDataJson();
console.log(`Completed: ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors > 0 ? 1 : 0);
