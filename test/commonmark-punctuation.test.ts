import { isCommonMarkPunctuation } from "../src/commonmark-punctuation";

describe("CommonMark punctuation classification", () => {
    it.each(["「", "」", "。", "、", "!", "→", "＝", "©", "💡"])(
        "treats %s as punctuation",
        (character) => {
            expect(isCommonMarkPunctuation(character)).toBe(true);
        }
    );

    it.each(["あ", "A", "1", " "])("does not treat %s as punctuation", (character) => {
        expect(isCommonMarkPunctuation(character)).toBe(false);
    });

    it("does not treat a missing character as punctuation", () => {
        expect(isCommonMarkPunctuation(undefined)).toBe(false);
    });
});
