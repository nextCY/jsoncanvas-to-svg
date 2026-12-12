// 极简 Markdown → 绘制行片段（不引重型库,保护包体）。
// v1 仅:按换行切行、标题降级为 bold、去掉 **/*/`/链接 标记保留文本。
// 复杂 Markdown（图片/表格/嵌入）推迟 v2。
export interface MdLine {
  text: string;
  bold: boolean;
}

export function mdToLines(md: string): MdLine[] {
  return md.split(/\r?\n/).map((raw) => {
    const heading = /^(#{1,6})\s+(.*)$/.exec(raw);
    let text = heading ? heading[2] : raw;
    text = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/\[(.*?)\]\((.*?)\)/g, '$1')
      .replace(/`(.*?)`/g, '$1');
    return { text, bold: Boolean(heading) };
  });
}
