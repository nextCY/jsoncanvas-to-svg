#!/usr/bin/env node
import fs from 'node:fs';
import { canvasToSvg } from '../dist/index.js';

function usage() {
  console.log(`Usage: jsoncanvas-to-svg <input.canvas | -> [-o output.svg] [--allow-missing-text]

Convert a JSON Canvas 1.0 (.canvas) file to a standalone vector SVG.

Options:
  -o, --output <file>     Write SVG to file (defaults to stdout)
  --allow-missing-text    Replace missing text fields with empty placeholders
  -h, --help              Show this help message`);
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
  usage();
  process.exit(args.length === 0 ? 1 : 0);
}

let inputPath = '';
let outputPath = '';
let allowMissingText = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-o' || a === '--output') {
    outputPath = args[++i] || '';
  } else if (a === '--allow-missing-text') {
    allowMissingText = true;
  } else if (!inputPath) {
    inputPath = a;
  }
}

if (!inputPath) {
  usage();
  process.exit(1);
}

try {
  const raw = inputPath === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(inputPath, 'utf8');
  const svg = canvasToSvg(raw, { allowMissingText });
  if (outputPath) {
    fs.writeFileSync(outputPath, svg, 'utf8');
  } else {
    process.stdout.write(svg + '\n');
  }
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  process.stderr.write(`jsoncanvas-to-svg: ${msg}\n`);
  process.exit(1);
}
