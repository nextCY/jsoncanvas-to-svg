export const FONT_SIZE = 14;
export const LINE_HEIGHT = 20;
export const TEXT_PADDING = 10;
export const FONT_FAMILY = '-apple-system, system-ui, sans-serif';
export function textFont(bold) {
    return `${bold ? 'bold ' : ''}${FONT_SIZE}px ${FONT_FAMILY}`;
}
/** Use the same font metrics for preview, PNG and SVG line breaks. */
export function createTextMeasurer(context) {
    const ctx = context ?? (typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d'));
    return (text, bold) => {
        if (!text)
            return 0;
        if (ctx) {
            const font = textFont(bold);
            if (ctx.font !== font)
                ctx.font = font;
            return ctx.measureText(text).width;
        }
        // A DOM-free fallback for server-side SVG generation.
        return Array.from(text).reduce((width, char) => width + FONT_SIZE * (/[^\u0000-\u00ff]/u.test(char) ? 1 : 0.6), 0)
            * (bold ? 1.08 : 1);
    };
}
/** Preserve explicit newlines, prefer word boundaries, and split long words/CJK safely. */
export function wrapLines(lines, maxWidth, measure = createTextMeasurer()) {
    if (maxWidth <= 0)
        return lines;
    return lines.flatMap(({ text, bold }) => {
        if (!text)
            return [{ text: '', bold }];
        if (text.length <= 64 && measure(text, bold) <= maxWidth)
            return [{ text, bold }];
        const chars = Array.from(text);
        const n = chars.length;
        const offsets = new Int32Array(n + 1);
        for (let i = 0; i < n; i++)
            offsets[i + 1] = offsets[i] + chars[i].length;
        const slice = (a, b) => text.slice(offsets[a], offsets[b]);
        const wrapped = [];
        let start = 0;
        let hint = Math.min(n, Math.max(8, Math.floor(maxWidth / (FONT_SIZE * 0.6))));
        while (start < n) {
            const rem = n - start;
            if (rem <= 1) {
                wrapped.push({ text: slice(start, n), bold });
                break;
            }
            const p = Math.min(rem, Math.max(1, hint));
            let lo;
            let hi;
            if (measure(slice(start, start + p), bold) <= maxWidth) {
                if (p === rem) {
                    wrapped.push({ text: slice(start, n), bold });
                    break;
                }
                let good = p;
                let step = 4;
                while (good + step <= rem && measure(slice(start, start + good + step), bold) <= maxWidth) {
                    good += step;
                    step <<= 1;
                }
                if (good === rem) {
                    wrapped.push({ text: slice(start, n), bold });
                    break;
                }
                if (good + step > rem) {
                    if (measure(slice(start, n), bold) <= maxWidth) {
                        wrapped.push({ text: slice(start, n), bold });
                        break;
                    }
                    lo = good;
                    hi = rem - 1;
                }
                else {
                    lo = good;
                    hi = good + step - 1;
                }
            }
            else {
                let bad = p;
                let step = 4;
                while (bad - step > 1 && measure(slice(start, start + bad - step), bold) > maxWidth) {
                    bad -= step;
                    step <<= 1;
                }
                lo = Math.max(1, bad - step);
                hi = Math.max(1, bad - 1);
            }
            while (lo < hi) {
                const mid = (lo + hi + 1) >> 1;
                if (measure(slice(start, start + mid), bold) <= maxWidth)
                    lo = mid;
                else
                    hi = mid - 1;
            }
            hint = lo;
            const fitStr = slice(start, start + lo);
            const wordBreak = fitStr.search(/\s+\S*$/u);
            if (wordBreak > 0) {
                wrapped.push({ text: fitStr.slice(0, wordBreak).trimEnd(), bold });
                const targetOffset = offsets[start] + wordBreak;
                while (start < n && offsets[start] < targetOffset)
                    start++;
            }
            else {
                wrapped.push({ text: fitStr.trimEnd(), bold });
                start += lo;
            }
            while (start < n && /^\s$/u.test(chars[start]))
                start++;
        }
        return wrapped.length ? wrapped : [{ text: '', bold }];
    });
}
