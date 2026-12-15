#!/usr/bin/env node
// Repository checks for SAANS.
//
// Every check here restates a rule that already exists in a document, so that
// the rule is executed rather than remembered:
//
//   links             docs/08-appendix/DOCUMENT_STANDARDS.md, review checklist
//   dash punctuation  same document, writing rule 7
//   prohibited terms  docs/03-clinical/CLAIMS_AND_BOUNDARIES.md
//   headers           docs/08-appendix/DOCUMENT_STANDARDS.md, required header
//   network edge      docs/04-engineering/adr/ADR-003-on-device-only.md
//   index coverage    docs/README.md, "This index routes"
//
// Scope: Markdown prose and the small amount of code in this repository.
// Code string review becomes mandatory when the Android module exists.
//
// Usage: node tools/check.mjs [--verbose]
// Exit code 0 when every check passes, 1 otherwise.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VERBOSE = process.argv.includes("--verbose");
const SKIP_DIRS = new Set(["node_modules", ".git", ".gradle", "build", "out"]);

const rel = (file) => path.relative(ROOT, file).split(path.sep).join("/");

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const allFiles = walk(ROOT);
const markdown = allFiles.filter((f) => f.endsWith(".md"));
const code = allFiles.filter((f) => /\.(mjs|js|py|kt|kts|xml|gradle)$/.test(f));

// ---------- Markdown helpers ----------

// Blank out fenced code blocks. Tables, Mermaid and shell examples are not prose.
function stripFences(text) {
  let inFence = false;
  return text.split(/\r?\n/).map((line) => {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return ""; }
    return inFence ? "" : line;
  }).join("\n");
}

const stripInlineCode = (text) => text.replace(/`[^`\n]*`/g, (m) => " ".repeat(m.length));
const stripComments = (text) => text.replace(/<!--[\s\S]*?-->/g, "");

const isTableSeparator = (line) => /^[\s|:-]+$/.test(line) && line.includes("-");
const isRule = (line) => /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line);

function proseLines(text) {
  return stripInlineCode(stripComments(stripFences(text))).split(/\r?\n/);
}

// ---------- Rules ----------

// The machine-checkable subset of the prohibited list. Unqualified "validated",
// "accurate" and "proven" remain review items, because a regex cannot tell a
// permitted "reported limits of agreement" from a prohibited accuracy claim.
const PROHIBITED = [
  { code: "diagnose-verb", re: /\bdiagnos(?:e|es|ed|ing)\b/i },
  { code: "detects", re: /\bdetects\b/i },
  { code: "screens-for-tuberculosis", re: /screens?\s+(?:a\s+)?(?:person\s+)?for\s+tuberculosis/i },
  { code: "detects-pneumonia", re: /detects?\s+pneumonia/i },
  { code: "grade-equivalence", re: /\b(?:stethoscope|clinical|hospital)-grade\b/i },
  { code: "ai-powered", re: /\bAI-powered\b/i },
  { code: "replaces-clinician", re: /replaces?\s+the\s+(?:clinician|doctor)\b/i },
  { code: "unsourced-accuracy", re: /\b95\s+percent\s+accurate\b/i },
  { code: "clinically-validated", re: /\bclinically\s+validated\b/i },
];

// Documents whose job is to name the terms, so a hit is the point of the file.
// Shipped copy such as the submission and the pitch is deliberately absent:
// those files are checked strictly, and quote terms only inside marked blocks.
const TERM_OWNERS = new Map([
  ["docs/03-clinical/CLAIMS_AND_BOUNDARIES.md", "owns the prohibited list"],
  ["docs/01-charter/RISK_REGISTER.md", "R-07 names the terms that trigger escalation"],
  ["docs/01-charter/DECISION_LOG.md", "D-14 quotes the withdrawn line"],
  ["tools/check.mjs", "defines the patterns"],
  ["reference/verifier.mjs", "holds the runtime rule table"],
  ["reference/adversarial.mjs", "holds adversarial fixtures"],
  ["reference/test/verifier.test.mjs", "asserts the fixtures are blocked"],
]);

// Lines between these markers are quotations, not copy. A file can therefore
// keep a record of removed wording without becoming unscannable.
const ALLOW_OPEN = "check:allow-prohibited";
const ALLOW_CLOSE = "check:end-allow-prohibited";

function scanLines(text) {
  let inFence = false;
  let quoted = false;
  return text.split(/\r?\n/).map((raw, index) => {
    if (/^\s*(```|~~~)/.test(raw)) {
      inFence = !inFence;
      return { index, line: "", skip: true, quoted };
    }
    if (raw.includes(ALLOW_OPEN)) {
      quoted = true;
      return { index, line: "", skip: true, quoted };
    }
    if (raw.includes(ALLOW_CLOSE)) {
      quoted = false;
      return { index, line: "", skip: true, quoted: true };
    }
    return { index, line: inFence ? "" : stripInlineCode(raw), skip: inFence, quoted };
  });
}

const termOwnerFor = (file) => {
  const name = rel(file);
  if (TERM_OWNERS.has(name)) return TERM_OWNERS.get(name);
  for (const [prefix, reason] of TERM_OWNERS) {
    if (prefix.endsWith("/") && name.startsWith(prefix)) return reason;
  }
  return null;
};

// The header rule, with the exemptions that the classification table in
// DOCUMENT_STANDARDS already implies.
const HEADER_EXEMPT = new Map([
  ["README.md", "repository entry point"],
  ["AGENTS.md", "agent instructions, not a project document"],
  ["CHANGELOG.md", "append-only history, where a version field means nothing"],
]);

const headerExemptFor = (file) => {
  const name = rel(file);
  if (HEADER_EXEMPT.has(name)) return HEADER_EXEMPT.get(name);
  if (name.startsWith("docs/04-engineering/adr/")) return "ADR template defines its own header";
  return null;
};

// Built in parts so the checker does not flag its own source.
const INTERNET = ["android", "permission", "INTERNET"].join(".");

// ---------- Checks ----------

const results = [];
const fail = (name, detail) => results.push({ name, ok: false, detail });
const pass = (name, detail) => results.push({ name, ok: true, detail });

// 1. Relative links resolve.
{
  const broken = [];
  let checked = 0;
  for (const file of markdown) {
    const text = stripFences(fs.readFileSync(file, "utf8"));
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const clean = target.split("#")[0];
      if (!clean) continue;
      checked++;
      if (!fs.existsSync(path.resolve(path.dirname(file), clean))) {
        broken.push(`${rel(file)} -> ${target}`);
      }
    }
  }
  if (broken.length) fail("links", `${broken.length} broken of ${checked}\n    ${broken.join("\n    ")}`);
  else pass("links", `${checked} relative links resolve`);
}

// 2. No typographic dash and no double hyphen in prose.
{
  const hits = [];
  for (const file of markdown) {
    proseLines(fs.readFileSync(file, "utf8")).forEach((line, index) => {
      if (isTableSeparator(line) || isRule(line)) return;
      if (/[\u2014\u2013]|--/.test(line)) hits.push(`${rel(file)}:${index + 1}: ${line.trim()}`);
    });
  }
  if (hits.length) fail("dash punctuation", `${hits.length} hit(s)\n    ${hits.join("\n    ")}`);
  else pass("dash punctuation", "no em dash, en dash or double hyphen in prose");
}

// 3. Prohibited terms.
{
  const violations = [];
  let quoted = 0;
  for (const file of [...markdown, ...code]) {
    const owner = termOwnerFor(file);
    for (const entry of scanLines(fs.readFileSync(file, "utf8"))) {
      if (entry.skip || entry.line === "") continue;
      for (const rule of PROHIBITED) {
        if (!rule.re.test(entry.line)) continue;
        if (owner || entry.quoted) {
          quoted++;
          if (VERBOSE) console.log(`  quoted: ${rel(file)}:${entry.index + 1} (${rule.code})`);
        } else {
          violations.push(`${rel(file)}:${entry.index + 1}: ${rule.code}: ${entry.line.trim()}`);
        }
      }
    }
  }
  if (violations.length) fail("prohibited terms", `${violations.length} in checked prose\n    ${violations.join("\n    ")}`);
  else pass("prohibited terms", `0 in checked prose, ${quoted} quoted in term-owner files`);
}

// 4. Header metadata.
{
  const missing = [];
  for (const file of [...markdown]) {
    if (headerExemptFor(file)) continue;
    const head = fs.readFileSync(file, "utf8").split(/\r?\n/).slice(0, 12).join("\n");
    if (!/Document ID/.test(head)) missing.push(rel(file));
  }
  if (missing.length) fail("headers", `missing a document id\n    ${missing.join("\n    ")}`);
  else pass("headers", "every document carries a document id, or is exempt by kind");
}

// 5. No network edge.
{
  const hits = [];
  for (const file of allFiles) {
    if (rel(file) === "tools/check.mjs") continue;
    if (!/\.(md|mjs|js|py|kt|kts|xml|gradle|json|toml|yml|yaml)$/.test(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    text.split(/\r?\n/).forEach((line, index) => {
      if (line.includes(INTERNET) || /uses-permission[^>]*INTERNET/i.test(line)) {
        hits.push(`${rel(file)}:${index + 1}: ${line.trim()}`);
      }
    });
  }
  if (hits.length) fail("network edge", `network permission declared\n    ${hits.join("\n    ")}`);
  else pass("network edge", "no internet permission or network edge declared anywhere");
}

// 6. Every document under docs/ is routed by the index.
{
  const index = fs.readFileSync(path.join(ROOT, "docs", "README.md"), "utf8");
  const routed = new Set();
  for (const match of index.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split("#")[0];
    if (!clean.endsWith(".md")) continue;
    routed.add(rel(path.resolve(path.join(ROOT, "docs"), clean)));
  }
  const orphans = markdown
    .filter((f) => rel(f).startsWith("docs/") && rel(f) !== "docs/README.md")
    .filter((f) => !routed.has(rel(f)))
    .map(rel);
  if (orphans.length) fail("index", `not routed by docs/README.md\n    ${orphans.join("\n    ")}`);
  else pass("index", `every document under docs/ is routed by the index`);
}

// 7. The decision thresholds match the protocol table.
// This is the one duplication that cannot be removed: prose needs the numbers,
// and code needs the numbers. So the duplication is checked rather than blessed.
{
  const { AGE_BANDS } = await import(pathToFileURL(path.join(ROOT, "reference", "decision.mjs")).href);
  const doc = fs.readFileSync(path.join(ROOT, "docs", "03-clinical", "PROTOCOL_ALIGNMENT.md"), "utf8");
  const labels = new Map([
    ["Under 2 months", "under_2_months"],
    ["2 to 12 months", "2_to_12_months"],
    ["12 to 59 months", "12_to_59_months"],
  ]);
  const documented = new Map();
  for (const line of doc.split(/\r?\n/)) {
    const match = line.match(/^\|\s*([^|]+?)\s*\|\s*(\d+)\s+breaths per minute or more\s*\|/);
    if (!match) continue;
    const key = labels.get(match[1].trim());
    if (key) documented.set(key, Number(match[2]));
  }
  const problems = [];
  if (documented.size !== labels.size) {
    problems.push(`parsed ${documented.size} of ${labels.size} IMCI rows from the protocol table`);
  }
  for (const [key, threshold] of documented) {
    const coded = AGE_BANDS[key]?.threshold;
    if (coded !== threshold) problems.push(`${key}: document says ${threshold}, decision code says ${coded}`);
  }
  for (const key of Object.keys(AGE_BANDS)) {
    if (!documented.has(key)) problems.push(`${key}: present in the decision code, missing from the protocol table`);
  }
  if (problems.length) fail("thresholds", `protocol table and decision code disagree\n    ${problems.join("\n    ")}`);
  else pass("thresholds", `${documented.size} IMCI thresholds match the decision code`);
}

// ---------- Report ----------

const width = Math.max(...results.map((r) => r.name.length));
console.log(`SAANS repository checks, ${new Date().toISOString().slice(0, 10)}\n`);
for (const result of results) {
  console.log(`${result.ok ? "PASS" : "FAIL"}  ${result.name.padEnd(width)}  ${result.detail}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
