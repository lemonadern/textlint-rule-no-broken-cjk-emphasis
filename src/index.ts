import type { TextlintRuleReporter } from "@textlint/types";

import { isCommonMarkPunctuation } from "./commonmark-punctuation";

const STAR_RUN_PATTERN = /\*+/gu;
const WHITESPACE_PATTERN = /^\s$/u;

function characterBefore(text: string, index: number): string | undefined {
    return /.$/u.exec(text.slice(0, index))?.[0];
}

function characterAfter(text: string, index: number): string | undefined {
    return /^./u.exec(text.slice(index))?.[0];
}

function isNonSpaceNonPunctuation(character: string | undefined): boolean {
    return (
        character !== undefined &&
        !WHITESPACE_PATTERN.test(character) &&
        !isCommonMarkPunctuation(character)
    );
}

function isEscaped(text: string, index: number): boolean {
    let backslashCount = 0;
    for (let cursor = index - 1; cursor >= 0 && text[cursor] === "\\"; cursor -= 1) {
        backslashCount += 1;
    }
    return backslashCount % 2 === 1;
}

const reporter: TextlintRuleReporter = (context) => {
    const { Syntax, RuleError, locator, report } = context;

    return {
        [Syntax.Str](node) {
            for (const match of node.raw.matchAll(STAR_RUN_PATTERN)) {
                const delimiter = match[0];
                const start = match.index;
                const end = start + delimiter.length;

                if (delimiter.length > 3 || isEscaped(node.raw, start)) {
                    continue;
                }

                const before = characterBefore(node.raw, start);
                const after = characterAfter(node.raw, end);
                const padding = locator.range([start, end]);

                if (isNonSpaceNonPunctuation(before) && isCommonMarkPunctuation(after)) {
                    report(
                        node,
                        new RuleError(
                            `\`${delimiter}\` の直後が約物または記号のため、強調の開始として解釈されません。` +
                                `約物または記号を強調範囲の外に出すか、\`${delimiter}\` の直前に空白を入れてください。`,
                            { padding }
                        )
                    );
                    continue;
                }

                if (isCommonMarkPunctuation(before) && isNonSpaceNonPunctuation(after)) {
                    report(
                        node,
                        new RuleError(
                            `\`${delimiter}\` の直前が約物または記号のため、強調の終了として解釈されません。` +
                                `約物または記号を強調範囲の外に出すか、\`${delimiter}\` の直後に空白を入れてください。`,
                            { padding }
                        )
                    );
                }
            }
        }
    };
};

export default reporter;
