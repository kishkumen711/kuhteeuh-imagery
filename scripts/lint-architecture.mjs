#!/usr/bin/env node
/**
 * Kuhteeuh Imagery — Architecture & Codacy Pre-Flight Guardrail
 *
 * Mechanically enforces repository layout and active Codacy rulesets locally:
 *  1. Lowercase kebab-case filenames under assets/, data/, and scripts/
 *  2. Strict directory placement (CSS -> assets/css, JS -> assets/js, images -> assets/images)
 *  3. Image size cap (<= 300 KB per committed image; blocks accidental RAW commits)
 *  4. Zero inline <script> blocks and valid relative asset paths in index.html
 *  5. Codacy ESLint/Opengrep JS hygiene: zero innerHTML/outerHTML/eval/new Function/var,
 *     no dynamic delete, and <= 75 effective lines per function
 *  6. Valid JSON in data/*.json and relative path integrity
 *  7. Least-privilege GitHub Actions permissions (Checkov CKV2_GHA_1)
 *  8. Presence of cross-agent protocol files (AGENTS.md, CLAUDE.md, Copilot, Cursor)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_IMAGE_BYTES = 300 * 1024;
const LINE_BUDGET = 450;
const MAX_FN_LINES = 75;
const SAFE_CHARS_RE = /^[a-z0-9.-]+$/;
const IMAGE_EXTS = new Set(['.webp', '.jpg', '.jpeg', '.png', '.avif', '.svg']);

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

function resolveInsideRoot(targetPath) {
  const resolved = path.resolve(ROOT, targetPath);
  if (resolved !== ROOT && !resolved.startsWith(`${ROOT}${path.sep}`)) {
    throw new Error(`Path escapes repository root: ${targetPath}`);
  }
  return resolved;
}

function safeExists(targetPath) {
  const safePath = resolveInsideRoot(targetPath);
  // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal, javascript.pathtraversal.rule-non-literal-fs-filename
  return fs.existsSync(safePath);
}

function safeReadUtf8(targetPath) {
  const safePath = resolveInsideRoot(targetPath);
  // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal, javascript.pathtraversal.rule-non-literal-fs-filename
  return fs.readFileSync(safePath, 'utf8');
}

function safeReadDir(targetPath) {
  const safePath = resolveInsideRoot(targetPath);
  // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal, javascript.pathtraversal.rule-non-literal-fs-filename
  return fs.readdirSync(safePath, { withFileTypes: true });
}

function safeStat(targetPath) {
  const safePath = resolveInsideRoot(targetPath);
  // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal, javascript.pathtraversal.rule-non-literal-fs-filename
  return fs.statSync(safePath);
}

function isKebabFilename(base) {
  if (!SAFE_CHARS_RE.test(base)) {
    return false;
  }
  const parts = base.split('.');
  if (parts.length > 2 || parts[0].length === 0) {
    return false;
  }
  const stem = parts[0];
  return !stem.startsWith('-') && !stem.endsWith('-') && !stem.includes('--');
}

function walkFiles(relDir) {
  const results = [];
  if (!safeExists(relDir)) {
    return results;
  }
  for (const entry of safeReadDir(relDir)) {
    const childRel = path.posix.join(relDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(childRel));
    } else {
      results.push(childRel);
    }
  }
  return results;
}

function validateAssetFile(rel) {
  const base = path.posix.basename(rel);
  if (!isKebabFilename(base)) {
    fail(`${rel}: filename must be lowercase kebab-case (no spaces or uppercase)`);
  }
  const ext = path.posix.extname(base);
  if (ext === '.css' && !rel.startsWith('assets/css/')) {
    fail(`${rel}: CSS files must live inside assets/css/`);
  }
  if (ext === '.js' && !rel.startsWith('assets/js/')) {
    fail(`${rel}: browser JS modules must live inside assets/js/`);
  }
  if (IMAGE_EXTS.has(ext)) {
    if (!rel.startsWith('assets/images/')) {
      fail(`${rel}: image files must live inside assets/images/`);
    }
    const size = safeStat(rel).size;
    if (size > MAX_IMAGE_BYTES) {
      fail(`${rel}: image is ${Math.round(size / 1024)} KB (exceeds ${MAX_IMAGE_BYTES / 1024} KB limit)`);
    }
  }
}

function checkNamingAndPlacement() {
  for (const dirName of ['assets', 'data', 'scripts']) {
    for (const rel of walkFiles(dirName)) {
      validateAssetFile(rel);
    }
  }
}

function checkEntryPageIntegrity() {
  const entryFile = 'index.html';
  if (!safeExists(entryFile)) {
    fail('Missing root index.html');
    return;
  }
  const markup = safeReadUtf8(entryFile);
  const scriptMatches = [...markup.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (const match of scriptMatches) {
    const attrs = match[1] || '';
    const body = (match[2] || '').trim();
    if (!/\bsrc\s*=/i.test(attrs) && body.length > 0) {
      fail('index.html: inline <script> blocks are forbidden; move logic to assets/js/');
    }
  }

  const assetRefs = [...markup.matchAll(/(?:src|href|srcset)="(assets\/[^"]+)"/g)].map((m) => m[1]);
  for (const ref of assetRefs) {
    if (!safeExists(ref)) {
      fail(`index.html: broken relative asset path "${ref}"`);
    }
  }

  if (markup.includes('california destinations')) {
    fail('index.html: marquee still contains deprecated "california destinations" text');
  }
}

function isEffectiveLine(line) {
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    return false;
  }
  return !trimmed.startsWith('//') && !trimmed.startsWith('*') && !trimmed.startsWith('/*');
}

function updateBraceState(line, state) {
  for (const ch of line) {
    if (ch === '{') {
      state.depth += 1;
      state.started = true;
    } else if (ch === '}') {
      state.depth -= 1;
    }
  }
}

function countFunctionEffectiveLines(lines, startIdx) {
  const state = { depth: 0, started: false };
  let effective = 0;
  for (let j = startIdx; j < lines.length; j += 1) {
    updateBraceState(lines[j], state);
    if (isEffectiveLine(lines[j])) {
      effective += 1;
    }
    if (state.started && state.depth === 0) {
      return effective;
    }
  }
  return effective;
}

function checkFunctionLengths(rel, code) {
  const lines = code.split(/\r?\n/);
  const fnStartRe = /^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(/;
  for (let i = 0; i < lines.length; i += 1) {
    const match = lines[i].match(fnStartRe);
    if (!match) {
      continue;
    }
    const effective = countFunctionEffectiveLines(lines, i);
    if (effective > MAX_FN_LINES) {
      fail(`${rel}:${i + 1}: function "${match[1]}" has ${effective} lines (Codacy ESLint9 max is ${MAX_FN_LINES})`);
    }
  }
}

function checkJsModules() {
  const jsFiles = [
    ...walkFiles('assets/js').filter((f) => f.endsWith('.js')),
    ...walkFiles('scripts').filter((f) => f.endsWith('.mjs'))
  ];
  const forbidden = [
    { re: /\.innerHTML\s*=/, label: 'innerHTML assignment (DOM XSS risk)' },
    { re: /\.outerHTML\s*=/, label: 'outerHTML assignment (DOM XSS risk)' },
    { re: /\bdocument\.write\s*\(/, label: 'document.write()' },
    { re: /\beval\s*\(/, label: 'eval()' },
    { re: /\bnew\s+Function\s*\(/, label: 'new Function()' },
    { re: /^\s*var\s+/m, label: 'var declaration (use const/let)' },
    { re: /\bdelete\s+[A-Za-z0-9_]+\[/, label: 'dynamic property delete (use Map)' }
  ];

  for (const rel of jsFiles) {
    const code = safeReadUtf8(rel);
    const lines = code.split(/\r?\n/).length;
    if (lines > LINE_BUDGET) {
      warn(`${rel}: ${lines} lines exceeds soft module budget (${LINE_BUDGET})`);
    }
    if (rel.startsWith('assets/js/')) {
      for (const rule of forbidden) {
        if (rule.re.test(code)) {
          fail(`${rel}: forbidden pattern detected — ${rule.label}`);
        }
      }
    }
    checkFunctionLengths(rel, code);
  }
}

function checkDataJson() {
  for (const rel of walkFiles('data').filter((f) => f.endsWith('.json'))) {
    try {
      const parsed = JSON.parse(safeReadUtf8(rel));
      if (rel === 'data/featured-images.json') {
        if (!Array.isArray(parsed) || parsed.length !== 8) {
          fail(`${rel}: expected exactly 8 featured image slots (3-2-3 layout)`);
        }
        for (const item of parsed) {
          if (!safeExists(item.img)) {
            fail(`${rel}: broken image path "${item.img}"`);
          }
        }
      }
    } catch (err) {
      fail(`${rel}: invalid JSON (${err.message})`);
    }
  }
}

function checkWorkflowsAndProtocols() {
  for (const rel of walkFiles('.github/workflows').filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))) {
    const yml = safeReadUtf8(rel);
    if (!/^permissions:\s*$/m.test(yml) || !/^\s+contents:\s*read\s*$/m.test(yml)) {
      fail(`${rel}: must declare top-level "permissions: contents: read" (Codacy Checkov CKV2_GHA_1)`);
    }
  }

  const requiredProtocols = [
    'AGENTS.md',
    'CLAUDE.md',
    '.github/copilot-instructions.md',
    '.cursor/rules/codacy-guardrails.mdc',
    'ARCHITECTURE.md'
  ];
  for (const rel of requiredProtocols) {
    if (!safeExists(rel) || safeReadUtf8(rel).trim().length === 0) {
      fail(`${rel}: required AI agent protocol/architecture file is missing or empty`);
    }
  }
}

console.log('Kuhteeuh Imagery Architecture & Codacy Guardrail (scripts/lint-architecture.mjs)');
console.log('--------------------------------------------------------------------------------');
checkNamingAndPlacement();
checkEntryPageIntegrity();
checkJsModules();
checkDataJson();
checkWorkflowsAndProtocols();
console.log(`Completed: ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors > 0 ? 1 : 0);
