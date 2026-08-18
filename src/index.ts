import type { TextlintRuleReporter } from "@textlint/types";

import { isCommonMarkPunctuation } from "./commonmark-punctuation";
import { isLeftFlanking, isRightFlanking } from "./flanking";

const STAR_RUN_PATTERN = /\*+/gu;

function characterBefore(text: string, index: number): string | undefined {
    return /.$/u.exec(text.slice(0, index))?.[0];
}

function characterAfter(text: string, index: number): string | undefined {
    return /^./u.exec(text.slice(index))?.[0];
}

function isEscaped(text: string, index: number): boolean {
    let backslashCount = 0;
    for (let cursor = index - 1; cursor >= 0 && text[cursor] === "\\"; cursor -= 1) {
        backslashCount += 1;
    }
    return backslashCount % 2 === 1;
}

type DelimiterRun = {
    delimiter: string;
    start: number;
    end: number;
    canOpen: boolean;
    canClose: boolean;
    before: string | undefined;
    after: string | undefined;
};

type Role = "open" | "close";

function assignRoles(runs: readonly DelimiterRun[]): (Role | undefined)[] {
    const roles: (Role | undefined)[] = runs.map(() => undefined);
    const indicesByLength = new Map<number, number[]>();
    runs.forEach((run, index) => {
        const indices = indicesByLength.get(run.delimiter.length) ?? [];
        indices.push(index);
        indicesByLength.set(run.delimiter.length, indices);
    });
    for (const indices of indicesByLength.values()) {
        const pairedCount = indices.length - (indices.length % 2);
        for (let order = 0; order < pairedCount; order += 1) {
            roles[indices[order]!] = order % 2 === 0 ? "open" : "close";
        }
    }
    return roles;
}

const reporter: TextlintRuleReporter = (context) => {
    const { Syntax, RuleError, locator, report } = context;

    return {
        [Syntax.Str](node) {
            const text = node.raw;
            const runs: DelimiterRun[] = [];

            for (const match of text.matchAll(STAR_RUN_PATTERN)) {
                const delimiter = match[0];
                const start = match.index;
                const end = start + delimiter.length;

                if (delimiter.length > 3 || isEscaped(text, start)) {
                    continue;
                }

                const before = characterBefore(text, start);
                const after = characterAfter(text, end);
                const canOpen = isLeftFlanking(before, after);
                const canClose = isRightFlanking(before, after);

                if (!canOpen && !canClose) {
                    continue;
                }

                runs.push({ delimiter, start, end, canOpen, canClose, before, after });
            }

            const roles = assignRoles(runs);

            runs.forEach((run, index) => {
                // 孤立 run（相手がいない）はペアから役割を決められないため、単独の隣接文字から推定する
                const role = roles[index] ?? (isCommonMarkPunctuation(run.before) ? "close" : "open");
                const padding = locator.range([run.start, run.end]);

                // canOpen/canClose は隣接が空白のときも false になるため、role とのミスマッチだけで
                // 報告すると「約物または記号のため」というメッセージと事実が食い違いうる。
                // 隣接文字が実際に約物・記号であることも確認する。
                if (role === "open" && !run.canOpen && isCommonMarkPunctuation(run.after)) {
                    report(
                        node,
                        new RuleError(
                            `\`${run.delimiter}\` の直後が約物または記号のため、強調の開始として解釈されません。` +
                                `約物または記号を強調範囲の外に出すか、\`${run.delimiter}\` の直前に空白を入れてください。`,
                            { padding }
                        )
                    );
                    return;
                }

                if (role === "close" && !run.canClose && isCommonMarkPunctuation(run.before)) {
                    report(
                        node,
                        new RuleError(
                            `\`${run.delimiter}\` の直前が約物または記号のため、強調の終了として解釈されません。` +
                                `約物または記号を強調範囲の外に出すか、\`${run.delimiter}\` の直後に空白を入れてください。`,
                            { padding }
                        )
                    );
                }
            });
        }
    };
};

export default reporter;
