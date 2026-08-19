# CLAUDE.md

CJK 約物との隣接によって Markdown の強調として解釈されない `*` / `**` / `***` を検出する textlint ルール。CommonMark の flanking 判定の再実装ではなく、AST 上で強調に変換されず `Str` ノードに残った delimiter を検査するヒューリスティック。

## コマンド

```sh
npm test           # vitest run（textlint-tester ベースのテストを含む）
npm run typecheck  # tsc --noEmit
npm run build      # tsc → lib/ へ出力
```

Node.js は mise で 24.18.0 に固定（`mise.toml`）。単一テストの実行は `npx vitest run test/index.test.ts`。

## 構成

- `src/index.ts` — ルール本体。`Str` ノード単位で `\*+` の [delimiter run](https://spec.commonmark.org/0.31.2/#delimiter-run)（連続する `*`）を走査し、同じ長さの delimiter run を左から開始役/終了役にペアリングしたうえで、`src/flanking.ts` の判定結果と役割の不一致を報告する
- `src/flanking.ts` — CommonMark の left-flanking / right-flanking 判定（`*` の canOpen / canClose に対応）
- `src/commonmark-punctuation.ts` — CommonMark 定義の約物・記号判定（`\p{P}` + `\p{S}`）
- `test/markdown-parser.test.ts` — characterization test。境界例に対するパーサの実測（AST 構成）を固定する
- `test/index.test.ts` — textlint-tester による valid / invalid テスト
- `PLAN.md` — 実装計画書。意図的に未追跡のまま残しており、**コミットに含めない**

## 設計上の決定

- **`Str` ノード単位で検査する**。これによりインラインコード・コードブロック・リンク URL・HTML は自然に検査対象外になる。delimiter がノード境界をまたぐ実例が確認された場合のみ `Paragraph` 単位への拡張を検討する
- 除外条件：エスケープされた delimiter run（先頭のバックスラッシュで一続き全体を除外）、4 個以上連続する `*`
- `_` / `__` は対象外（単語内利用の追加規則があり誤検出が増えるため、後続バージョンで検討）
- fixer / suggestion は提供しない。「約物を外に出す」か「delimiter の外側に空白を入れる」かは文脈依存で、ルール側で決定できない
- 診断メッセージは日本語。回避策は必ず両方（約物を外へ出す・空白を入れる）を案内し、どちらかを推奨しない。`CommonMark` などの背景用語はメッセージに含めず README で説明する
- 同じ長さの delimiter run は、左から機械的に「開始 → 終了 → 開始 → …」の対とみなす。孤立した delimiter run（個数が奇数のときの最後の 1 個）だけは対応関係を決められないため独立判定にフォールバックする
- 対応付けは出現順序だけで決まり周辺の文字は見ないため、壊れた終了記号を見逃したり、逆に成立している開始記号を終了失敗として誤検出したりすることがある（既知の limitation。README「注意点」参照）

## テストの書き方

- valid / invalid の判断を憶測で決めない。境界例は先に `@textlint/markdown-to-ast` でパーサの実測を確認し、必要なら characterization test に追加してから期待値を書く
- invalid ケースではメッセージと `range` を検証する

## コミット前の確認

```sh
npm test && npm run typecheck && npm run build
git diff --check
```

依存関係を変更した場合は `npm audit`、公開前は `npm pack --dry-run` で配布内容（`lib/` のみ）を確認する。
