import { parse } from "@textlint/markdown-to-ast";

type InlineNodeSummary = {
    type: string;
    raw: string;
    range: readonly [number, number];
};

function summarizeInlineNodes(markdown: string): InlineNodeSummary[] {
    const document = parse(markdown);
    const paragraph = document.children[0];
    if (paragraph?.type !== "Paragraph") {
        throw new Error("Expected the input to produce a paragraph");
    }
    return paragraph.children.map(({ type, raw, range }) => ({
        type,
        raw,
        range
    }));
}

describe("CommonMark emphasis parsing", () => {
    it.each([
        {
            markdown: "私は**「あれ」**と言った",
            expected: [
                {
                    type: "Str",
                    raw: "私は**「あれ」**と言った",
                    range: [0, 14]
                }
            ]
        },
        {
            markdown: "私は **「あれ」** と言った",
            expected: [
                { type: "Str", raw: "私は ", range: [0, 3] },
                { type: "Strong", raw: "**「あれ」**", range: [3, 11] },
                { type: "Str", raw: " と言った", range: [11, 16] }
            ]
        },
        {
            markdown: "「**重要**」",
            expected: [
                { type: "Str", raw: "「", range: [0, 1] },
                { type: "Strong", raw: "**重要**", range: [1, 7] },
                { type: "Str", raw: "」", range: [7, 8] }
            ]
        },
        {
            markdown: "**重要**（補足）",
            expected: [
                { type: "Strong", raw: "**重要**", range: [0, 6] },
                { type: "Str", raw: "（補足）", range: [6, 10] }
            ]
        },
        {
            markdown: "**これは文末。**次の文",
            expected: [
                {
                    type: "Str",
                    raw: "**これは文末。**次の文",
                    range: [0, 13]
                }
            ]
        },
        {
            markdown: "**SMTP（Simple Mail Transfer Protocol）**は送信用です",
            expected: [
                {
                    type: "Str",
                    raw: "**SMTP（Simple Mail Transfer Protocol）**は送信用です",
                    range: [0, 45]
                }
            ]
        },
        {
            markdown: "これは**「重要」な箇所**です",
            expected: [
                {
                    type: "Str",
                    raw: "これは**「重要」な箇所**です",
                    range: [0, 16]
                }
            ]
        }
    ])("$markdown", ({ markdown, expected }) => {
        expect(summarizeInlineNodes(markdown)).toEqual(expected);
    });
});
