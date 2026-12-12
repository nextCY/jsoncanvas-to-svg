// 解析并校验 JSON Canvas 1.0（https://jsoncanvas.org/spec/1.0/）。纯逻辑、可单测。
export class CanvasParseError extends Error {
    code;
    constructor(message, code = 'invalid_canvas') {
        super(message);
        this.code = code;
        this.name = 'CanvasParseError';
    }
}
const SIDES = ['top', 'right', 'bottom', 'left'];
const NODE_TYPES = ['text', 'file', 'link', 'group'];
const num = (v) => typeof v === 'number' && Number.isFinite(v);
export function parseCanvas(text, options = {}) {
    const warnings = [];
    let raw;
    try {
        raw = JSON.parse(text);
    }
    catch {
        throw new CanvasParseError('Not valid JSON — is this a .canvas file?', 'invalid_json');
    }
    if (raw == null || typeof raw !== 'object' || Array.isArray(raw)) {
        throw new CanvasParseError('Empty or non-object canvas.');
    }
    const rawNodes = raw.nodes ?? [];
    const rawEdges = raw.edges ?? [];
    if (!Array.isArray(rawNodes))
        throw new CanvasParseError('"nodes" must be an array.');
    if (!Array.isArray(rawEdges))
        throw new CanvasParseError('"edges" must be an array.');
    const nodes = rawNodes.map((n, i) => {
        if (!n || typeof n !== 'object')
            throw new CanvasParseError(`Node ${i}: not an object`);
        if (typeof n.id !== 'string')
            throw new CanvasParseError(`Node ${i}: missing id`);
        if (!NODE_TYPES.includes(n.type))
            throw new CanvasParseError(`Node ${n.id}: unknown type "${n.type}"`);
        for (const k of ['x', 'y', 'width', 'height']) {
            if (!num(n[k]))
                throw new CanvasParseError(`Node ${n.id}: missing/invalid ${k}`);
        }
        if (n.type === 'text' && n.text == null) {
            if (!options.allowMissingText)
                throw new CanvasParseError(`Text node ${n.id}: missing text`, 'missing_text');
            warnings.push({ code: 'missing_text', nodeId: n.id });
            return { ...n, text: '' };
        }
        if (n.type === 'text' && typeof n.text !== 'string')
            throw new CanvasParseError(`Text node ${n.id}: text must be a string`);
        if (n.type === 'file' && typeof n.file !== 'string')
            throw new CanvasParseError(`File node ${n.id}: missing file`);
        if (n.type === 'link' && typeof n.url !== 'string')
            throw new CanvasParseError(`Link node ${n.id}: missing url`);
        return n;
    });
    const ids = new Set(nodes.map((n) => n.id));
    const edges = rawEdges.map((e, i) => {
        if (!e || typeof e !== 'object')
            throw new CanvasParseError(`Edge ${i}: not an object`);
        if (typeof e.id !== 'string')
            throw new CanvasParseError(`Edge ${i}: missing id`);
        if (!ids.has(e.fromNode))
            throw new CanvasParseError(`Edge ${e.id}: fromNode "${e.fromNode}" not found`);
        if (!ids.has(e.toNode))
            throw new CanvasParseError(`Edge ${e.id}: toNode "${e.toNode}" not found`);
        for (const k of ['fromSide', 'toSide']) {
            if (e[k] != null && !SIDES.includes(e[k]))
                throw new CanvasParseError(`Edge ${e.id}: bad ${k}`);
        }
        return e;
    });
    return warnings.length ? { nodes, edges, warnings } : { nodes, edges };
}
export function boundingBox(c) {
    if (c.nodes.length === 0)
        return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const n of c.nodes) {
        minX = Math.min(minX, n.x);
        minY = Math.min(minY, n.y);
        maxX = Math.max(maxX, n.x + n.width);
        maxY = Math.max(maxY, n.y + n.height);
    }
    return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}
