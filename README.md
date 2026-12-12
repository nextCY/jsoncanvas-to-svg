# jsoncanvas-to-svg

Zero-dependency **JSON Canvas 1.0 (`.canvas`) → standalone vector SVG** renderer and CLI for Node.js, Workers, and browsers.

- **Spec-aligned**: Parses and validates [JSON Canvas 1.0](https://jsoncanvas.org/spec/1.0/) (`text`, `group`, `file`, and `link` nodes, Obsidian preset colors `"1"`–`"6"` + custom hex colors, auto-routed edge anchors, arrowheads, and edge labels).
- **DOM-free & universal**: Pure ESM TypeScript with built-in CJK & word-boundary line wrapping—works in Node.js, Deno, Bun, Cloudflare Workers, CI pipelines, and browsers (you can also inject a custom `CanvasRenderingContext2D` text measurer in browsers).
- **Zero runtime dependencies**: Lightweight single-pass SVG string builder with XML escaping and per-card `<clipPath>` bounds.

> **Interactive Browser Playground (PNG 1×/2×, SVG & batch ZIP, 100% client-side):**
> Try it online without installing anything at **[moremoretools.com/json-canvas-to-svg/](https://moremoretools.com/json-canvas-to-svg/)** or **[moremoretools.com/json-canvas-viewer/](https://moremoretools.com/json-canvas-viewer/)**.

![Sample JSON Canvas rendered to SVG](examples/sample.svg)

---

## Quick Start (CLI)

Run directly from GitHub with `npx` (no build step required):

```bash
npx github:nextCY/jsoncanvas-to-svg examples/sample.canvas -o board.svg

# Or read from stdin and write SVG to stdout:
cat board.canvas | npx github:nextCY/jsoncanvas-to-svg - > board.svg
```

---

## Programmatic API (TypeScript / ESM)

```bash
npm install github:nextCY/jsoncanvas-to-svg
```

```ts
import { canvasToSvg, parseCanvas, renderSvg } from 'jsoncanvas-to-svg';
import fs from 'node:fs';

const raw = fs.readFileSync('board.canvas', 'utf8');

// One-step .canvas JSON -> <svg> string:
const svg = canvasToSvg(raw);
fs.writeFileSync('board.svg', svg, 'utf8');

// Or parse & inspect bounding box / nodes first:
const board = parseCanvas(raw, { allowMissingText: true });
console.log(`Nodes: ${board.nodes.length}, Edges: ${board.edges.length}`);
```

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `allowMissingText` | `boolean` | `false` | Recover malformed `type: "text"` nodes missing `text` by substituting `""` and recording `canvas.warnings`. |
| `measureText` | `(text: string, bold: boolean) => number` | Built-in code-point estimator (or Canvas 2D in browser) | Optional custom text-width function for pixel-exact font metrics. |

---

## What Gets Rendered

| JSON Canvas Element | SVG Output |
| --- | --- |
| `text` nodes | Rounded card (`rx="6"`), clipped text block, Markdown headings rendered bold, inline emphasis stripped cleanly, explicit line breaks & lists preserved. |
| `group` nodes | Tinted background frame (`fill-opacity="0.06"`) with group title label. |
| `file` & `link` nodes | Clean placeholder cards showing vault path/subpath or target URL (external files are never fetched). |
| `edges` | Anchor-to-anchor vector lines with automatic side selection when `fromSide`/`toSide` are omitted, optional `fromEnd`/`toEnd` arrowheads, and haloed midpoint labels. |

For format details, coordinate edge cases, and troubleshooting oversized canvas exports, see the **[JSON Canvas 1.0 File Structure & Repair Guide](https://moremoretools.com/blog/what-is-a-json-canvas-file/)** and **[Sharing an Obsidian Canvas Without Obsidian](https://moremoretools.com/blog/open-obsidian-canvas-without-obsidian/)**.

---

## Development

```bash
npm test          # Runs Node built-in test runner
npm run build     # Rebuilds dist/ with TypeScript
```

## License

[MIT](LICENSE)
