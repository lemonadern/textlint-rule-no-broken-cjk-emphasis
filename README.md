# @lemonadern/textlint-rule-no-broken-cjk-emphasis

CJK の約物との位置関係によって、Markdown の強調として解釈されない `*` を検出する textlint ルール

## 検出する問題

CommonMark の強調構文は、`*` の前後にある約物等が絡むケースについての規定があります。この規則は分かち書き前提で定義されているため、分かち書きをしない CJK の文章では直感的に書くと強調規則を満たせないパターンを踏むことがしばしばあります。
たとえば、次の `**` は強調として解釈されず、レンダリング結果にも `**` が残ります。

```markdown
私は**「あれ」**と言った
```

このルールは Markdown 中の強調マーカー `*`、`**`、`***` のうち、約物との関係で強調として解釈されなかったパターンを検出するヒューリスティックです。

CommonMark 準拠のパーサを前提としたルールのため、 CJK friendly な挙動のパーサでは導入の必要はありません。

## インストール

```sh
npm install --save-dev @lemonadern/textlint-rule-no-broken-cjk-emphasis
```

## 設定

`.textlintrc` の `rules` に次の設定を追加します。

```json
{
  "rules": {
    "@lemonadern/no-broken-cjk-emphasis": true
  }
}
```

設定項目はありません。

## 修正方法

警告が出た箇所では、約物または記号を強調範囲の外へ出す方法と、問題のある `*` の外側に空白を入れる方法を選べます。

```markdown
<!-- NG: 警告される -->
私は**「あれ」**と言った

<!-- OK: 約物を外へ出す -->
私は「**あれ**」と言った

<!-- OK: 外側に空白を入れる -->
私は **「あれ」** と言った
```

終了側だけが解釈されない場合も同様に、二つの方法を選べます。

```markdown
<!-- NG: 警告される -->
**これは文末。**次の文

<!-- OK: 約物を外へ出す -->
**これは文末**。次の文

<!-- OK: 外側に空白を入れる -->
**これは文末。** 次の文
```

このルールは文意に合う修正方法を決定できないため、自動修正と suggestion を提供しません。

## 検出対象外

現状では次の記述を検出対象外とします。

- `_` と `__` を使う強調
- バックスラッシュでエスケープされた `*`
- 4 個以上連続する `*`
- インラインコードとコードブロック
- リンクの URL とタイトル
- HTML タグと属性

リンクの表示テキストは通常の文章として検査します。

## 注意点

このルールは CommonMark と異なる規則で CJK の約物に隣接した強調を解釈するパーサやプラグインには適用できません。
そのようなパーサやプラグインを使う場合は、警告の必要性を確認したうえで無効化してください。

各 [delimiter run](https://spec.commonmark.org/0.31.2/#delimiter-run)（他の `*` に挟まれていない連続した `*`）が
強調の開始・終了に使えるかどうかは、CommonMark と同じ flanking 条件で判定します。一方、どの開始とどの終了が
対になっているかは CommonMark の delimiter stack を再実装したものではなく、このルール独自のヒューリスティックで
決めています。具体的には、同じ `Str` ノード内で同じ長さのものだけを集め、文中に現れる順序で 1 個目を開始、
2 個目を終了、3 個目を開始…と機械的に組にしています。この割り当ては前後の文字を見ないため、
実際の役割と食い違うことがあります。その結果、壊れている `*` が報告されないことも、強調の開始として成立している
`*` が終了の失敗として報告されることもあります。たとえば次の入力では、1 個目の `**`（直前が `）`）が
壊れた終了記号ですが報告されず、2 個目の `**`（直前が `、`、直後が `U`）が終了失敗として報告されます。

```markdown
AB は A（B）**の略。URL は通常、**Uniform Resource Locator
```

バックスラッシュが強調記号の先頭の `*` をエスケープしている場合は、その一続きの `*` 全体を検出対象外とします。
一続きの `*` の一部だけがエスケープされている記述についても、それぞれの `*` を個別に評価することはせず、
まとめて対象外として扱います。

## 参考資料

問題の背景と検出ロジックの出典です。

- [Emphasis with CJK punctuation — commonmark-spec #650](https://github.com/commonmark/commonmark-spec/issues/650) — 問題の出典となる CommonMark spec の議論
- [Emphasis and East Asian text — CommonMark forum](https://talk.commonmark.org/t/emphasis-and-east-asian-text/2491) — CommonMark 側の議論
- [なぜ強調表示できず \*\* が表示されるのか — Perl で始まった Markdown の歴史と日本語文書における課題](https://speakerdeck.com/kwahiro/nazeqiang-diao-biao-shi-dekizu-star-star-gabiao-shi-sarerunoka-perldeshi-matutamarkdownnoli-shi-tori-ben-yu-wen-shu-niokeruke-ti) — 問題の歴史的経緯の解説（YAPC::Fukuoka 2025）
- [Markdown で日本語のテキストの括弧囲みを強調するのが難しい件](https://gist.github.com/MurakamiShinyu/da24dbd6c1c2342331aa9dda23de477f) — 日本語での解説
- [cmark-cjk-lint.rb](https://gist.github.com/ssig33/62bdcb313c92a12fbb01335e69f18b4c) — 検出ロジックの参考にした正規表現ベースの実装
- [remark-cjk-friendly](https://github.com/tats-u/markdown-cjk-friendly) — 検出ではなくパーサ側で問題を解消するアプローチ。この種のパーサを使う環境では本ルールの無効化を検討してください

## ライセンス

MIT
