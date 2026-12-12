import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { canvasToSvg, parseCanvas, CanvasParseError, boundingBox } from '../dist/index.js';

test('renders sample JSON Canvas 1.0 to valid standalone SVG', () => {
  const raw = fs.readFileSync(new URL('../examples/sample.canvas', import.meta.url), 'utf8');
  const svg = canvasToSvg(raw);
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(svg.includes('JSON Canvas 1.0 → SVG'));
  assert.ok(svg.includes('canvasToSvg()'));
  assert.ok(svg.includes('marker-end="url(#arrow)"'));
  assert.ok(svg.endsWith('</svg>'));
});

test('validates malformed JSON and missing edge references', () => {
  assert.throws(() => parseCanvas('{bad'), CanvasParseError);
  assert.throws(
    () => parseCanvas(JSON.stringify({ nodes: [], edges: [{ id: 'e1', fromNode: 'a', toNode: 'b' }] })),
    /fromNode/
  );
});

test('supports allowMissingText recovery and CJK wrapping without DOM', () => {
  const raw = JSON.stringify({
    nodes: [
      { id: 't1', type: 'text', x: 0, y: 0, width: 120, height: 80, text: '这是一段很长的中文与English混合文本用于测试无DOM环境下的自动换行' },
      { id: 't2', type: 'text', x: 160, y: 0, width: 100, height: 60 },
    ],
    edges: [],
  });
  const parsed = parseCanvas(raw, { allowMissingText: true });
  assert.equal(parsed.warnings?.length, 1);
  assert.equal(boundingBox(parsed).width, 260);
  const svg = canvasToSvg(raw, { allowMissingText: true });
  assert.ok((svg.match(/<text /g) || []).length >= 3);
});

test('CLI converts .canvas file to stdout', () => {
  const out = execFileSync(
    process.execPath,
    [new URL('../bin/cli.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), new URL('../examples/sample.canvas', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')],
    { encoding: 'utf8' }
  );
  assert.ok(out.trim().startsWith('<svg '));
});
