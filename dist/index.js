export { CanvasParseError, parseCanvas, boundingBox, } from './canvas-parse.js';
export { PRESETS, resolveColor } from './canvas-colors.js';
export { mdToLines } from './md-lite.js';
export { createTextMeasurer, wrapLines, FONT_SIZE, LINE_HEIGHT, TEXT_PADDING, FONT_FAMILY, } from './text-layout.js';
export { renderSvg, escapeXml, anchor, pickSide, nodeLines } from './render-svg.js';
import { parseCanvas } from './canvas-parse.js';
import { renderSvg } from './render-svg.js';
/**
 * Parse a JSON Canvas 1.0 string (.canvas) and render it to a standalone SVG string.
 * Runs in Node.js, Deno, Bun, Workers, and browsers with zero dependencies.
 */
export function canvasToSvg(jsonText, options = {}) {
    const canvas = parseCanvas(jsonText, { allowMissingText: options.allowMissingText });
    return renderSvg(canvas, options.measureText);
}
