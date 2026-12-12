// JSON Canvas `canvasColor`：预设数字 "1".."6" 或 hex 字符串。
// 预设取一套与 Obsidian 接近的颜色;具体值可调。
export const PRESETS: Record<string, string> = {
  '1': '#e93147', // red
  '2': '#ec7500', // orange
  '3': '#e0ac00', // yellow
  '4': '#44cf6e', // green
  '5': '#00bfbc', // cyan
  '6': '#a882ff', // purple
  default: '#7c7c7c',
};

/** 把 canvasColor 规整为具体 hex 色。未知、缺省或非法的值都给中性色。 */
export function resolveColor(c: string | undefined): string {
  if (!c) return PRESETS.default;
  if (c.startsWith('#')) return /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c) ? c : PRESETS.default;
  return PRESETS[c] ?? PRESETS.default;
}
