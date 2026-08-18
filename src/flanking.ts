import { isCommonMarkPunctuation } from "./commonmark-punctuation";

const WHITESPACE_PATTERN = /^\s$/u;

function isSpaceLikeOrAbsent(character: string | undefined): boolean {
    return character === undefined || WHITESPACE_PATTERN.test(character);
}

// CommonMark Spec, "Emphasis and strong emphasis":
// left-flanking: https://spec.commonmark.org/0.31.2/#left-flanking-delimiter-run
// right-flanking: https://spec.commonmark.org/0.31.2/#right-flanking-delimiter-run
export function isLeftFlanking(before: string | undefined, after: string | undefined): boolean {
    if (isSpaceLikeOrAbsent(after)) {
        return false;
    }
    if (!isCommonMarkPunctuation(after)) {
        return true;
    }
    return isSpaceLikeOrAbsent(before) || isCommonMarkPunctuation(before);
}

export function isRightFlanking(before: string | undefined, after: string | undefined): boolean {
    if (isSpaceLikeOrAbsent(before)) {
        return false;
    }
    if (!isCommonMarkPunctuation(before)) {
        return true;
    }
    return isSpaceLikeOrAbsent(after) || isCommonMarkPunctuation(after);
}
