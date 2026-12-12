export {
  CanvasParseError,
  parseCanvas,
  boundingBox,
  type NodeType,
  type BaseNode,
  type TextNode,
  type FileNode,
  type LinkNode,
  type GroupNode,
  type CanvasNode,
  type CanvasEdge,
  type Canvas,
  type BBox,
} from './canvas-parse.js';
export { PRESETS, resolveColor } from './canvas-colors.js';
export { mdToLines, type MdLine } from './md-lite.js';
export {
  createTextMeasurer,
  wrapLines,
  FONT_SIZE,
  LINE_HEIGHT,
  TEXT_PADDING,
  FONT_FAMILY,
  type TextMeasurer,
} from './text-layout.js';
export { renderSvg, escapeXml, anchor, pickSide, nodeLines } from './render-svg.js';

import { parseCanvas } from './canvas-parse.js';
import { renderSvg } from './render-svg.js';
import type { TextMeasurer } from './text-layout.js';

export interface CanvasToSvgOptions {
  allowMissingText?: boolean;
  measureText?: TextMeasurer;
}

/**
 * Parse a JSON Canvas 1.0 string (.canvas) and render it to a standalone SVG string.
 * Runs in Node.js, Deno, Bun, Workers, and browsers with zero dependencies.
 */
export function canvasToSvg(jsonText: string, options: CanvasToSvgOptions = {}): string {
  const canvas = parseCanvas(jsonText, { allowMissingText: options.allowMissingText });
  return renderSvg(canvas, options.measureText);
}
