# @lemonadern/textlint-rule-no-broken-cjk-emphasis

CJK の約物との位置関係によって、Markdown の強調として解釈されない `*` を検出する textlint ルールです。

## 検出する問題

CommonMark の強調構文は、`*` の前後にある空白、約物、記号から、強調の開始または終了に使えるかを決めます。
たとえば、次の `**` は強調として解釈されず、レンダリング結果にも `**` が残ります。

```markdown
私は**「あれ」**と言った
```

このルールは、強調へ変換されず `Str` ノードに残った `*`、`**`、`***` のうち、次の形を報告します。

- 開始側の `*` の直前が文字で、直後が約物または記号
- 終了側の `*` の直前が約物または記号で、直後が文字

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

検出できないパターンとして、壊れた終了記号が先に来て有効な開始記号が後に続くような並びがあります。
このルールは、同じ長さの強調記号（`*`、`**`、`***`）が文中に現れる順序だけを見て、1個目を開始、2個目を終了、
3個目を開始…というように機械的に組にしており、周辺の文字列や文意は見ません。そのため、この並びでは壊れている
ほうの記号を報告できないことがあります。同じ理由で逆に、有効な開始記号が「終了として解釈されません」と
誤って報告されることもあります。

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
