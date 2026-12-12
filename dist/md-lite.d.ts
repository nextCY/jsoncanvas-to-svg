export interface MdLine {
    text: string;
    bold: boolean;
}
export declare function mdToLines(md: string): MdLine[];
