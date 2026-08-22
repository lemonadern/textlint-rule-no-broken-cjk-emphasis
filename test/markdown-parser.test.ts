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
        },
        {
            markdown: "URL は通常、**Uniform Resource Locator（ユニフォーム・リソース・ロケーター）**の略です。",
            expected: [
                {
                    type: "Str",
                    raw: "URL は通常、**Uniform Resource Locator（ユニフォーム・リソース・ロケーター）**の略です。",
                    range: [0, 60]
                }
            ]
        },
        {
            // 直感に反する実測: 2 組目の `**` 開始側と 3 組目の `**` 終了側がペアになり、
            // `を意味し、B は` の部分が Strong として成立してしまう
            markdown: "A は**X（Y）**を意味し、B は**P（Q）**を意味する。",
            expected: [
                { type: "Str", raw: "A は**X（Y）", range: [0, 9] },
                { type: "Strong", raw: "**を意味し、B は**", range: [9, 21] },
                { type: "Str", raw: "P（Q）**を意味する。", range: [21, 33] }
            ]
        },
        {
            // 単一 Str に `**` が 3 個（奇数）残る例。いずれも「直前が約物・直後が文字」という
            // 局所的に同じ形をしており、どの run が対になっていないのかを周辺の文字だけでは決められない
            markdown:
                "AB は A（B）**の略。URL は通常、**Uniform Resource Locator（ユニフォーム・リソース・ロケーター）**の略です。",
            expected: [
                {
                    type: "Str",
                    raw: "AB は A（B）**の略。URL は通常、**Uniform Resource Locator（ユニフォーム・リソース・ロケーター）**の略です。",
                    range: [0, 74]
                }
            ]
        },
        {
            // 単一 Str に `**` が 2 個（偶数）残る例。1 個目（直前 `）`・直後 `の`）と
            // 2 個目（直前 `、`・直後 `U`）は局所的に同じ「約物 → 文字」の形をしており、
            // どちらが壊れた終了側かを周辺の文字だけでは決められない
            markdown: "AB は A（B）**の略。URL は通常、**Uniform Resource Locator",
            expected: [
                {
                    type: "Str",
                    raw: "AB は A（B）**の略。URL は通常、**Uniform Resource Locator",
                    range: [0, 48]
                }
            ]
        }
    ])("$markdown", ({ markdown, expected }) => {
        expect(summarizeInlineNodes(markdown)).toEqual(expected);
    });
});
