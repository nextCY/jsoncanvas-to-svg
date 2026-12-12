// Canvas → SVG 字符串。文本测量可注入，也支持无 DOM 环境。
// 与 render-canvas.ts 共享几何/颜色/文本逻辑,避免两套渲染漂移。
import type { Canvas, CanvasNode, CanvasEdge } from './canvas-parse.js';
import { boundingBox } from './canvas-parse.js';
import { resolveColor } from './canvas-colors.js';
import { mdToLines, type MdLine } from './md-lite.js';
import { createTextMeasurer, wrapLines, type TextMeasurer, FONT_SIZE as FONT, LINE_HEIGHT as LINE_H, TEXT_PADDING as TEXT_PAD, FONT_FAMILY } from './text-layout.js';

const PAD = 40;
const lineCache = new WeakMap<CanvasNode, MdLine[]>();

type Side = 'top' | 'right' | 'bottom' | 'left';

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function center(n: CanvasNode) {
  return { x: n.x + n.width / 2, y: n.y + n.height / 2 };
}

/** 节点指定边的锚点坐标。 */
export function anchor(n: CanvasNode, side: Side): { x: number; y: number } {
  const cx = n.x + n.width / 2;
  const cy = n.y + n.height / 2;
  switch (side) {
    case 'top':
      return { x: cx, y: n.y };
    case 'bottom':
      return { x: cx, y: n.y + n.height };
    case 'left':
      return { x: n.x, y: cy };
    case 'right':
      return { x: n.x + n.width, y: cy };
  }
}

/** 未显式给 side 时,按相对位置自动选一条边。 */
export function pickSide(from: CanvasNode, to: CanvasNode): Side {
  const a = center(from);
  const b = center(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
  return dy >= 0 ? 'bottom' : 'top';
}

/** 一个非 group 节点要绘制的文本行（text=Markdown;file/link=占位说明）。 */
export function nodeLines(n: CanvasNode, measure?: TextMeasurer, useCache = false): MdLine[] {
  if (useCache) {
    const cached = lineCache.get(n);
    if (cached) return cached;
  }
  let lines: MdLine[];
  switch (n.type) {
    case 'text':
      lines = mdToLines(n.text);
      break;
    case 'file':
      lines = [
        { text: `📄 ${n.file}${n.subpath ?? ''}`, bold: true },
        { text: '(external file — not embedded in .canvas)', bold: false },
      ];
            break;
    case 'link':
      lines = [
        { text: `🔗 ${n.url}`, bold: false },
        { text: '(external link)', bold: false },
      ];
      break;
    default:
      return [];
  }
  const wrapped = wrapLines(lines, n.width - TEXT_PAD * 2, measure);
  if (useCache) lineCache.set(n, wrapped);
  return wrapped;
}

function renderTextBlock(n: CanvasNode, lines: MdLine[], clipId: string): string {
  const px = n.x + TEXT_PAD;
  let py = n.y + TEXT_PAD + FONT;
  const tspans = lines
    .map((ln) => {
      const t = `<text x="${px}" y="${py}" font-size="${FONT}" font-weight="${ln.bold ? 'bold' : 'normal'}" fill="#1f2328">${escapeXml(
        ln.text,
      )}</text>`;
      py += LINE_H;
      return t;
    })
    .join('');
  return `<g clip-path="url(#${clipId})">${tspans}</g>`;
}

function renderNode(n: CanvasNode, i: number, measure: TextMeasurer, useCache: boolean): string {
  const stroke = resolveColor(n.color);
  if (n.type === 'group') {
    const label = n.label
      ? `<text x="${n.x + 8}" y="${n.y + 18}" font-size="13" font-weight="bold" fill="${stroke}">${escapeXml(
          n.label,
        )}</text>`
      : '';
    return `<rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="6" fill="${stroke}" fill-opacity="0.06" stroke="${stroke}" stroke-opacity="0.5" stroke-width="2"/>${label}`;
  }
  const clipId = `clip-${i}`;
  const clip = `<clipPath id="${clipId}"><rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="6"/></clipPath>`;
  const rect = `<rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="6" fill="#ffffff" stroke="${stroke}" stroke-width="2"/>`;
  return clip + rect + renderTextBlock(n, nodeLines(n, measure, useCache), clipId);
}

function renderEdge(byId: Map<string, CanvasNode>, e: CanvasEdge): string {
  const from = byId.get(e.fromNode);
  const to = byId.get(e.toNode);
  if (!from || !to) return '';
  const fs = e.fromSide ?? pickSide(from, to);
  const ts = e.toSide ?? pickSide(to, from);
  const p1 = anchor(from, fs);
  const p2 = anchor(to, ts);
  const stroke = resolveColor(e.color);
  const startArrow = e.fromEnd === 'arrow' ? ' marker-start="url(#arrow)"' : '';
  const endArrow = (e.toEnd ?? 'arrow') === 'arrow' ? ' marker-end="url(#arrow)"' : '';
  const line = `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="2"${startArrow}${endArrow}/>`;
  if (!e.label) return line;
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const label = `<text x="${mx}" y="${my}" font-size="12" text-anchor="middle" dominant-baseline="middle" paint-order="stroke" stroke="#ffffff" stroke-width="3" fill="#444">${escapeXml(
    e.label,
  )}</text>`;
  return line + label;
}

export function renderSvg(c: Canvas, customMeasure?: TextMeasurer): string {
  const useCache = customMeasure === undefined && typeof document !== 'undefined';
  const measure = customMeasure ?? createTextMeasurer();
  const bb = boundingBox(c);
  const vbX = bb.minX - PAD;
  const vbY = bb.minY - PAD;
  const vbW = Math.max(1, bb.width + PAD * 2);
  const vbH = Math.max(1, bb.height + PAD * 2);
  const byId = new Map(c.nodes.map((n) => [n.id, n]));

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" width="${vbW}" height="${vbH}" font-family="${FONT_FAMILY}">`,
  );
  parts.push(
    '<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#555"/></marker></defs>',
  );
  parts.push(`<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="#ffffff"/>`);
  c.nodes.forEach((n, i) => parts.push(renderNode(n, i, measure, useCache)));
  for (const e of c.edges) parts.push(renderEdge(byId, e));
  parts.push('</svg>');
  return parts.join('');
}
