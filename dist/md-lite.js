export function mdToLines(md) {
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
