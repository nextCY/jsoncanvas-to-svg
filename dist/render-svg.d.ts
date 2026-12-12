import type { Canvas, CanvasNode } from './canvas-parse.js';
import { type MdLine } from './md-lite.js';
import { type TextMeasurer } from './text-layout.js';
type Side = 'top' | 'right' | 'bottom' | 'left';
export declare function escapeXml(s: string): string;
/** 节点指定边的锚点坐标。 */
export declare function anchor(n: CanvasNode, side: Side): {
    x: number;
    y: number;
};
/** 未显式给 side 时,按相对位置自动选一条边。 */
export declare function pickSide(from: CanvasNode, to: CanvasNode): Side;
/** 一个非 group 节点要绘制的文本行（text=Markdown;file/link=占位说明）。 */
export declare function nodeLines(n: CanvasNode, measure?: TextMeasurer, useCache?: boolean): MdLine[];
export declare function renderSvg(c: Canvas, customMeasure?: TextMeasurer): string;
export {};
