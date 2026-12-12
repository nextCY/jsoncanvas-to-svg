import type { MdLine } from './md-lite.js';
export declare const FONT_SIZE = 14;
export declare const LINE_HEIGHT = 20;
export declare const TEXT_PADDING = 10;
export declare const FONT_FAMILY = "-apple-system, system-ui, sans-serif";
export type TextMeasurer = (text: string, bold: boolean) => number;
export declare function textFont(bold: boolean): string;
/** Use the same font metrics for preview, PNG and SVG line breaks. */
export declare function createTextMeasurer(context?: CanvasRenderingContext2D): TextMeasurer;
/** Preserve explicit newlines, prefer word boundaries, and split long words/CJK safely. */
export declare function wrapLines(lines: MdLine[], maxWidth: number, measure?: TextMeasurer): MdLine[];
