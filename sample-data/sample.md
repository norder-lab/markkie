# GFMおよびMarkdownViewer総合テスト用備忘録 / Comprehensive Test Note for MarkdownViewer and GFM

初回更新日: 2026/10/23(金)  
最終更新日: 2026/10/23(金)  

`#Markdown` `#テスト` `#GFM` `#見出し`  
`#markdown` `#test` `#gfm` `#heading`  

<div page-break></div>

## 1. 概要

本備忘録は, `MarkdownViewer` における GFM (GitHub Flavored Markdown) 構文および各種描画要素の表示結果を網羅的に検証するための統合テスト用文書です.  
h1 から h6 までの見出しスタイル, テキスト装飾, リスト, テーブル, コードブロック, LaTeX 数式, Mermaid ダイアグラムなどの描画確認を目的とします.  

> [!NOTE]
> hello

> [!TIP]
> hello

> [!IMPORTANT]
> hello

> [!WARNING]
> hello

> [!CAUTION]
> hello

> 単なる引用

## 2. 前提条件

### 2.1. 開発環境

**OS:** Linux / Windows 11  
**Editor:** Neovim 0.11.0  
**Plugin:** markview.nvim / MarkdownViewer  

### 2.2. 検証項目

- h1 〜 h6 の見出し階層とフォントサイズの表示
- GFM テキスト装飾, 自動リンク, リスト, タスクリスト
- テーブル表示およびアライメント
- インラインコードおよび各種言語のコードブロック
- LaTeX 形式によるインライン・ブロック数式
- Mermaid によるダイアグラムの描画


## 3. 見出し階層テスト（h2〜h6）

見出しのフォントサイズ, マージン, 余白のレンダリング結果を確認します.  

### 3.1. レベル 3 の見出し（h3）

これは h3 レベルの見出し下にある本文テキストです.  

#### 3.1.1. レベル 4 の見出し（h4）

これは h4 レベルの見出し下にある本文テキストです.  

##### 3.1.1.1. レベル 5 の見出し（h5）

これは h5 レベルの見出し下にある本文テキストです.  

###### 3.1.1.1.1. レベル 6 の見出し（h6）

これは h6 レベルの見出し下にある本文テキストです.  


## 4. 基本要素とテキスト装飾

### 4.1. インライン装飾と自動リンク

**太字** や *斜体* , ~~打ち消し線~~ の表示確認です.  
日本語文章中のインラインコード `cargo build` や `src/main.rs` は前後に半角スペースを挿入します.  
自動リンクの確認: https://github.com

### 4.2. リスト構造とタスクリスト

順序なしリスト:
- 項目 1
- 項目 2
- 項目 3
- 項目 4
- 項目 5
- 項目 6
  - ネスト項目 a
  - ネスト項目 b
  - ネスト項目 a
  - ネスト項目 b

1. hello
1. hello
1. hello
1. hello
1. hello
    1. hello
    1. hello
    1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello
1. hello

タスクリスト:
- [x] GFM 構文のサポート確認
- [ ] スタイルの微調整
- hello


## 5. テーブル表示

| 項目名 | 型 | アライメント | 説明 |
| :--- | :---: | ---: | :--- |
| `id` | `u64` | 中央揃え | 一意の識別子.  |
| `name` | `String` | 右揃え | コンポーネント名.  |
| `enabled` | `bool` | 左揃え | 有効化フラグ.  |


## 6. コードブロックと数式

### 6.1. コードブロック

Rust のソースコード表示例:

```rust
fn main() {
    let message = "Hello, MarkdownViewer!";
    println!("{}", message);
}
```

```
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
```

実行結果の表示例:

```text
Hello, MarkdownViewer!
```

### 6.2. 数式表現

インライン数式: $E = mc^2$

ブロック数式:

$$
f(x) = \int_{-\infty}^{\infty} e^{-x^2} dx
$$


## 7. ダイアグラム表示

```mermaid
flowchart TD
    A[入力データ] --> B{解析処理}
    B -- 成功 --> C[プレビュー描画]
    B -- エラー --> D[エラー表示]
```


## 8. 解決方法・検証手順

### 8.1. プレビューの実行

エディタでファイルを開き, プレビューを起動します.  

```bash
nvim comprehensive-test-memo.md
```

表示崩れが発生していないことを確認すれば検証完了です.  


## 9. 参考

[GitHub Docs, GitHub Flavored Markdown Spec(2026/10/23閲覧)](https://github.github.com/gfm/)
