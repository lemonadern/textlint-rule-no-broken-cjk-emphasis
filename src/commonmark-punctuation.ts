const COMMONMARK_PUNCTUATION_PATTERN = /^[\p{P}\p{S}]$/u;

export function isCommonMarkPunctuation(character: string | undefined): boolean {
    return character !== undefined && COMMONMARK_PUNCTUATION_PATTERN.test(character);
}
