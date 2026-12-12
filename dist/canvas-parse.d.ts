export declare class CanvasParseError extends Error {
    readonly code: string;
    constructor(message: string, code?: string);
}
export type NodeType = 'text' | 'file' | 'link' | 'group';
export interface BaseNode {
    id: string;
    type: NodeType;
    x: number;
    y: number;
    width: number;
    height: number;
    color?: string;
}
export interface TextNode extends BaseNode {
    type: 'text';
    text: string;
}
export interface FileNode extends BaseNode {
    type: 'file';
    file: string;
    subpath?: string;
}
export interface LinkNode extends BaseNode {
    type: 'link';
    url: string;
}
export interface GroupNode extends BaseNode {
    type: 'group';
    label?: string;
    background?: string;
    backgroundStyle?: 'cover' | 'ratio' | 'repeat';
}
export type CanvasNode = TextNode | FileNode | LinkNode | GroupNode;
export interface CanvasEdge {
    id: string;
    fromNode: string;
    toNode: string;
    fromSide?: 'top' | 'right' | 'bottom' | 'left';
    toSide?: 'top' | 'right' | 'bottom' | 'left';
    fromEnd?: 'none' | 'arrow';
    toEnd?: 'none' | 'arrow';
    color?: string;
    label?: string;
}
export interface Canvas {
    nodes: CanvasNode[];
    edges: CanvasEdge[];
    warnings?: {
        code: 'missing_text';
        nodeId: string;
    }[];
}
interface ParseOptions {
    allowMissingText?: boolean;
}
export declare function parseCanvas(text: string, options?: ParseOptions): Canvas;
export interface BBox {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
}
export declare function boundingBox(c: Canvas): BBox;
export {};
