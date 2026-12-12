// 解析并校验 JSON Canvas 1.0（https://jsoncanvas.org/spec/1.0/）。纯逻辑、可单测。
export class CanvasParseError extends Error {
  constructor(message: string, readonly code = 'invalid_canvas') {
    super(message);
    this.name = 'CanvasParseError';
  }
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
  warnings?: { code: 'missing_text'; nodeId: string }[];
}

interface ParseOptions {
  allowMissingText?: boolean;
}

const SIDES = ['top', 'right', 'bottom', 'left'];
const NODE_TYPES = ['text', 'file', 'link', 'group'];
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function parseCanvas(text: string, options: ParseOptions = {}): Canvas {
  const warnings: NonNullable<Canvas['warnings']> = [];
  let raw: any;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new CanvasParseError('Not valid JSON — is this a .canvas file?', 'invalid_json');
  }
  if (raw == null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new CanvasParseError('Empty or non-object canvas.');
  }

  const rawNodes = raw.nodes ?? [];
  const rawEdges = raw.edges ?? [];
  if (!Array.isArray(rawNodes)) throw new CanvasParseError('"nodes" must be an array.');
  if (!Array.isArray(rawEdges)) throw new CanvasParseError('"edges" must be an array.');

  const nodes: CanvasNode[] = rawNodes.map((n: any, i: number) => {
    if (!n || typeof n !== 'object') throw new CanvasParseError(`Node ${i}: not an object`);
    if (typeof n.id !== 'string') throw new CanvasParseError(`Node ${i}: missing id`);
    if (!NODE_TYPES.includes(n.type)) throw new CanvasParseError(`Node ${n.id}: unknown type "${n.type}"`);
    for (const k of ['x', 'y', 'width', 'height']) {
      if (!num(n[k])) throw new CanvasParseError(`Node ${n.id}: missing/invalid ${k}`);
    }
    if (n.type === 'text' && n.text == null) {
      if (!options.allowMissingText) throw new CanvasParseError(`Text node ${n.id}: missing text`, 'missing_text');
      warnings.push({ code: 'missing_text', nodeId: n.id });
      return { ...n, text: '' } as TextNode;
    }
    if (n.type === 'text' && typeof n.text !== 'string') throw new CanvasParseError(`Text node ${n.id}: text must be a string`);
    if (n.type === 'file' && typeof n.file !== 'string') throw new CanvasParseError(`File node ${n.id}: missing file`);
    if (n.type === 'link' && typeof n.url !== 'string') throw new CanvasParseError(`Link node ${n.id}: missing url`);
    return n as CanvasNode;
  });

  const ids = new Set(nodes.map((n) => n.id));
  const edges: CanvasEdge[] = rawEdges.map((e: any, i: number) => {
    if (!e || typeof e !== 'object') throw new CanvasParseError(`Edge ${i}: not an object`);
    if (typeof e.id !== 'string') throw new CanvasParseError(`Edge ${i}: missing id`);
    if (!ids.has(e.fromNode)) throw new CanvasParseError(`Edge ${e.id}: fromNode "${e.fromNode}" not found`);
    if (!ids.has(e.toNode)) throw new CanvasParseError(`Edge ${e.id}: toNode "${e.toNode}" not found`);
    for (const k of ['fromSide', 'toSide'] as const) {
      if (e[k] != null && !SIDES.includes(e[k])) throw new CanvasParseError(`Edge ${e.id}: bad ${k}`);
    }
    return e as CanvasEdge;
  });

  return warnings.length ? { nodes, edges, warnings } : { nodes, edges };
}

export interface BBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export function boundingBox(c: Canvas): BBox {
  if (c.nodes.length === 0) return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const n of c.nodes) {
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.width);
    maxY = Math.max(maxY, n.y + n.height);
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}
