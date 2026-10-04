#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const repoRoot = process.cwd();
const sourceRoot = path.join(repoRoot, "apps", "web", "src");

const rawPalette =
  /\b(?:bg|text|border|ring|from|to|via|decoration|placeholder)-(?:blue|green|emerald|yellow|amber|red|gray|slate|zinc|neutral|stone|purple|violet|indigo|pink|rose|fuchsia|orange|lime|teal|cyan|sky)-(?:50|100|200|300|400|500|600|700|800|900|950)(?:\/\d+)?\b/g;
const rawMonochrome = /\b(?:bg|text|border|ring|from|to|via)-(?:white|black)(?:\/\d+)?\b/g;
const rawHex = /#[0-9a-fA-F]{3,8}\b/g;
const restrictedAccent = /\b(?:hover|focus|focus-within|data-\[active\]|data-\[state=open\]):bg-accent(?:\/\d+)?\b/g;

const allowedRawHexFiles = new Set([
  path.join("apps", "web", "src", "components", "PaymentResponseDisplay.tsx"),
  path.join("apps", "web", "src", "components", "ui", "chart.tsx"),
]);

// A line containing this marker is skipped. Use it only for values that are data,
// not styling (for example a colour the user sends to a payment gateway).
const ignoreMarker = "design-check-ignore";

const skippedParts = [
  `${path.sep}other${path.sep}original`,
  `${path.sep}content${path.sep}`,
];

const extensions = new Set([".ts", ".tsx", ".js", ".jsx", ".css", ".md"]);
const findings = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (!extensions.has(path.extname(entry.name))) continue;
    scan(fullPath);
  }
}

function shouldSkip(filePath) {
  const normalized = filePath.split(path.sep).join(path.sep);
  return skippedParts.some((part) => normalized.includes(part));
}

function scan(filePath) {
  if (shouldSkip(filePath)) return;
  const rel = path.relative(repoRoot, filePath);
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (line.includes(ignoreMarker)) return;
    addMatches(rawPalette, "raw Tailwind palette utility", rel, index + 1, line);
    addMatches(rawMonochrome, "raw white/black utility", rel, index + 1, line);
    addMatches(restrictedAccent, "restricted accent interaction state", rel, index + 1, line);
    if (!allowedRawHexFiles.has(rel)) {
      addMatches(rawHex, "raw hex color", rel, index + 1, line);
    }
  });
}

function addMatches(pattern, label, rel, lineNumber, line) {
  pattern.lastIndex = 0;
  const matches = [...line.matchAll(pattern)].map((match) => match[0]);
  for (const match of matches) {
    findings.push({ label, rel, lineNumber, match });
  }
}

if (!fs.existsSync(sourceRoot)) {
  console.error(`Source root not found: ${sourceRoot}`);
  process.exit(1);
}

walk(sourceRoot);

if (findings.length) {
  console.error("APT design alignment check failed:");
  for (const finding of findings) {
    console.error(`${finding.rel}:${finding.lineNumber} ${finding.label}: ${finding.match}`);
  }
  process.exit(1);
}

console.log("APT design alignment check passed.");
