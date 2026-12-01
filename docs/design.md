# Markdown Viewer 基本設計書

初回更新日: 2026/09/08(火)  
最終更新日: 2026/09/08(火)  
作成者: norder  

`#Markdown` `#Viewer` `#Tauri` `#Rust` `#comrak`  
`#markdown` `#viewer` `#tauri` `#rust` `#comrak`  

## 1. 概要

本プロジェクトでは, Markdownファイルを快適に閲覧するためのデスクトップアプリケーションを開発します.  
現在使用しているMarkdownエディタや執筆環境を置き換えるのではなく, **Markdownを書く環境はそのままにして, 読むための環境だけを自分好みにすること**を目的とします.  
Markdownの解析にはRust製のMarkdownパーサである `comrak` を使用し, GFM(GitHub Flavored Markdown)に対応します.  
解析したMarkdownはHTMLへ変換し, Tauriによってデスクトップアプリケーションとして表示します. 表示部分にはWebViewを使用し, HTML/CSS/JavaScriptによってUIや表示上の機能を実装します.  
また, Nord ThemeをベースとしたLight / Darkテーマ, 目次(TOC), Mermaid, MathJaxなどに対応します.  
PDF出力については将来的な機能として想定しますが, 初期開発では対象外とします.  

## 2. 目的

### 2.1. 開発目的

本アプリケーションでは, Markdownファイルを「書くため」ではなく「読むため」の環境を整えることを目的とします.  
一般的なMarkdownエディタには編集機能が備わっていますが, 本プロジェクトでは編集機能を持たせず, Markdownの表示に必要な機能へ重点を置きます.  

主な目的は以下の通りです.  

- Markdownファイルを綺麗に表示できるようにします.
- GFMの記法を適切に表示できるようにします.
- 文書構造を把握しやすい目次を提供します.
- 長い文書でも読みやすいUIを提供します.
- RustによるMarkdown解析と, Web技術による表示を分離します.
- ブラウザではなく, Markdown閲覧専用のデスクトップアプリケーションとして提供します.

### 2.2. 基本方針

本プロジェクトでは, 以下の方針を基本とします.  
> **Markdownを書く環境は変えず, 読む環境だけを自分好みにします.**
そのため, Markdownエディタそのものを作るのではなく, `.md` ファイルを受け取って表示するViewerとして設計します.  
また, WebViewを利用しますが, 一般的なWebブラウザのようにアドレスバーやタブなどを持たせるのではなく, Markdown文書の表示に特化した専用ウィンドウとして構築します.  

## 3. システム構成

### 3.1. 全体構成

本アプリケーションは, Rustを中心としたバックエンドと, WebView上で動作するHTML/CSS/JavaScriptによるフロントエンドから構成します.  

主な技術構成は以下の通りです.  

| 項目 | 採用技術 |
|:---|:---|
| アプリケーションフレームワーク | Tauri |
| バックエンド | Rust |
| Markdownパーサ | comrak |
| Markdown仕様 | GFM |
| 表示エンジン | WebView |
| UI | HTML / CSS / JavaScript |
| デザイン | Nord Theme |
| 数式表示 | MathJax |
| ダイアグラム表示 | Mermaid |
| PDF出力 | 将来対応 |

### 3.2. システム構成図

```text
Markdown File
     │
     ▼
┌──────────────┐
│    comrak    │
│    GFM解析   │
└──────┬───────┘
       │
       ▼
     AST
       │
       ├──────────────────┐
       │                  │
       ▼                  ▼
┌──────────────┐   ┌──────────────┐
│ HTML生成     │   │ TOC生成      │
│ Rust         │   │ Rust         │
└──────┬───────┘   └──────┬───────┘
       │                  │
       └─────────┬────────┘
                 ▼
        ┌─────────────────┐
        │      Tauri      │
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │     WebView     │
        ├─────────────────┤
        │ HTML            │
        │ CSS             │
        │ JavaScript      │
        │ ├─ TOC          │
        │ ├─ Mermaid      │
        │ └─ MathJax      │
        └─────────────────┘
```

## 4. 技術選定

### 4.1. Rust

アプリケーションの主要な処理にはRustを使用します.  

Rustでは, Markdownファイルの読み込み, `comrak` による解析, HTML生成, TOC生成, ファイル操作などを担当します.  

また, 将来的にアプリケーションの機能を拡張する場合にも, Rust側へ処理を集約できる構成とします.  

### 4.2. Tauri

デスクトップアプリケーションのフレームワークにはTauriを使用します.  

Tauriを利用することで, Rustによるアプリケーション処理とWebViewによるHTML/CSS/JavaScriptの表示を組み合わせます.  

本プロジェクトではWebブラウザそのものを開発するのではなく, WebViewをアプリケーション内部の表示領域として利用します.  

そのため, ユーザーから見たアプリケーションはMarkdown Viewer専用のウィンドウとして提供します.  

### 4.3. comrak

Markdownの解析には `comrak` を使用します.  

厳密なCommonMarkのみを対象とするのではなく, GFMに対応することで, 以下のようなMarkdown記法を扱えるようにします.  

- テーブル
- タスクチェックボックス
- 取り消し線
- コードブロック
- 見出し
- リスト
- 引用
- リンク
- 画像
- その他GFMで利用される記法

Markdownの解析結果はASTとして扱い, そのASTを利用してHTMLとTOCを生成します.  

### 4.4. WebView

Markdownの最終的な表示にはWebViewを使用します.  
WebViewではHTMLを表示し, CSSによってデザインを適用します. JavaScriptは, TOCの操作やMermaid, MathJaxなどの表示処理を担当します.  
WebViewを採用することで, CSSによる柔軟なレイアウトやWeb標準の表示機能を利用できるようにします.  

## 5. Markdown処理

### 5.1. Markdownの読み込み

ユーザーがMarkdownファイルを開くと, Rust側で対象ファイルを読み込みます.  

読み込んだMarkdownは `comrak` に渡し, GFMとして解析します.  

### 5.2. AST

`comrak` によって解析されたMarkdownはASTとして扱います.  

ASTはMarkdownの文書構造を表しているため, HTML生成だけではなくTOC生成にも利用します.  

```text
Markdown
   │
   ▼
 comrak
   │
   ▼
  AST
 ┌─┴──────────────┐
 ▼                ▼
HTML生成          TOC生成
```

この構成にすることで, HTML側でMarkdownを再解析したり, JavaScriptによって見出しを検索してTOCを生成したりする必要をなくします.  

### 5.3. HTML生成

Markdown ASTをRust側で処理し, WebViewで表示するためのHTMLを生成します.  
生成したHTMLには, 見出し, 段落, リスト, テーブル, コードブロックなどのMarkdown要素を含めます.  
また, TOCから参照するために, 見出しには一意なIDを付与します.  
見出しIDの生成処理はRust側で統一し, TOCと本文で同じIDを利用するものとします.  

## 6. 目次(TOC)

### 6.1. 基本方針

目次はMarkdown本文に含まれる見出しから自動生成します.  

TOCの生成処理はRust側で行い, WebView側では生成されたTOCを表示することに専念します.  

```text
comrak AST
    │
    ▼
Headingを抽出
    │
    ▼
TOCデータを生成
    │
    ▼
WebViewへ渡す
    │
    ▼
HTMLとして表示
```

### 6.2. TOCデータ

TOCは, 文書構造を表すデータとしてRust側で管理します.  
例えば, 以下のような構造を想定します.  

```rust
struct TocItem {
    level: u8,
    title: String,
    id: String,
    children: Vec<TocItem>,
}
```

ここで, `level` は見出しレベル, `title` は見出し文字列, `id` は本文の見出しへ移動するためのIDを表します.  

### 6.3. TOCの表示

WebView側では, Rustから渡されたTOCデータをHTMLとして表示します.  
TOCのクリック時には, 対応する見出しへスクロールします.  
TOCの生成と表示を分離することで, 文書構造はRust, 見た目や操作はHTML/CSS/JavaScriptという役割分担にします.  

## 7. UI設計

### 7.1. 基本方針

UIはシンプルで落ち着いたデザインを基本とします.  
装飾を過度に増やすのではなく, 長時間Markdownを読むことを想定し, 可読性と操作性を優先します.  

### 7.2. テーマ

デザインにはNord Themeを採用します.  

Light / Darkの2種類のテーマを用意し, CSS Variablesを利用して色を管理します.  

```css
:root {
    --background: ...;
    --foreground: ...;
    --accent: ...;
}
```

テーマの切り替えによって, 本文, サイドバー, コードブロック, UIコンポーネントなどの色をまとめて変更できる構成とします.  

### 7.3. レイアウト

基本的には, Markdown本文とTOCを含む複数ペイン構成を想定します.  

```text
┌────────────────────────────────────────────┐
│ Markdown Viewer                            │
├──────────┬──────────────────────┬──────────┤
│          │                      │          │
│ Sidebar  │      Markdown        │   TOC    │
│          │      Content         │          │
│          │                      │          │
└──────────┴──────────────────────┴──────────┘
```

ウィンドウ幅が狭くなった場合には, ペインを縮小または非表示にするなど, レスポンシブに対応します.  

### 7.4. コードブロック

コードブロックは本文の可読性を損なわないように表示します.  
長いコードについては横方向へスクロールできるようにし, 行番号は表示しない方針とします.  
また, コードブロックには可能な場合, Markdownで指定された言語を表示します.  

## 8. Mermaid

Mermaidに対応し, Markdown内に記述されたMermaidコードをダイアグラムとして表示します.  
処理は基本的にWebView側で行い, JavaScriptからMermaidを利用して描画します.  

```text
Markdown
   │
   ▼
comrak
   │
   ▼
code block
   │
   ▼
WebView
   │
   ▼
Mermaid
   │
   ▼
Diagram
```

Mermaidの描画処理はMarkdownそのものの解析とは分離し, Markdownから生成されたHTMLをWebView側で表示する段階で処理します.  

## 9. MathJax

LaTeXによる数式表示に対応するため, MathJaxを利用します.  
Markdown本文中に記述された数式をWebView上でMathJaxに処理させ, 数式として表示します.  

```text
Markdown
   │
   ▼
comrak
   │
   ▼
HTML
   │
   ▼
WebView
   │
   ▼
MathJax
   │
   ▼
Rendered Formula
```

Mermaidと同様に, Markdownの構文解析と数式の描画処理を分離します.  

## 10. RustとWebViewの責務

本プロジェクトでは, RustとWebViewの責務を明確に分離します.  

### 10.1. Rust側

Rustでは, 主に以下の処理を担当します.  

- Markdownファイルの読み込み
- Markdownの解析
- GFM対応
- ASTの処理
- HTML生成
- 見出しIDの生成
- TOC生成
- TOCデータの管理
- ファイル操作
- アプリケーション設定の管理
- Tauriを介したWebViewとのデータ連携

### 10.2. WebView側

WebViewでは, 主に以下の処理を担当します.  

- HTMLの表示
- CSSによるデザイン
- Nord Themeの適用
- Light / Darkテーマの切り替え
- TOCの表示
- TOCから本文へのスクロール
- レスポンシブレイアウト
- Mermaidの描画
- MathJaxによる数式描画
- UI操作

### 10.3. 基本的な責務分離

```text
                Rust
                 │
        ┌────────┴────────┐
        │                 │
   文書の構造          アプリ処理
        │                 │
        ▼                 ▼
 Markdown解析         ファイル操作
 HTML生成             設定管理
 TOC生成              Tauri制御
        │
        └────────┬────────┘
                 ▼
              WebView
                 │
        ┌────────┴────────┐
        │                 │
      表示              操作
        │                 │
       HTML              TOC
       CSS             Theme
       JS              Mermaid
                       MathJax
```

## 11. データフロー

Markdownファイルを開いてから表示するまでの基本的な処理は, 以下の流れとします.  

```text
1. Markdownファイルを指定します.
        │
        ▼
2. Rustでファイルを読み込みます.
        │
        ▼
3. comrakでGFMとして解析します.
        │
        ▼
4. ASTを取得します.
        │
        ├───────────────┐
        ▼               ▼
5. HTMLを生成します   6. TOCを生成します
        │               │
        └───────┬───────┘
                ▼
7. Tauriを介してWebViewへ渡します.
                │
                ▼
8. HTML/CSS/JavaScriptで表示します.
                │
                ├── TOC
                ├── Mermaid
                └── MathJax
```

## 12. 設定

アプリケーションには, 表示に関する設定を用意します.  

初期段階では, 以下の設定を想定します.  

- Light / Darkテーマ
- TOCの表示 / 非表示
- TOCの表示階層
- レイアウトに関する設定

設定項目については, 実装を進めながら必要なものを追加します.  

また, 文書ごとの状態とアプリケーション全体の設定を混同しないように設計します.  

## 13. 非機能要件

### 13.1. 可読性

長時間Markdownを読むことを想定し, 本文の文字サイズ, 行間, コンテンツ幅などを調整して読みやすい表示を実現します.  

### 13.2. 操作性

一般的なWebView上で利用できる標準的な操作を可能な限り妨げないようにします.  
特に, テキスト選択, コピー, スクロール, キーボード操作などを不必要に制限しない方針とします.  

### 13.3. 保守性

Rustによる文書処理と, HTML/CSS/JavaScriptによる表示処理を分離し, それぞれの責務が明確になるようにします.  
また, CSSについては可能な限りCSS Variablesを利用し, テーマやUIの変更を容易にします.  

## 14. 初期開発範囲

初期バージョンでは, 以下の機能を実装対象とします.  

- `.md` ファイルの読み込み
- GFM Markdownの解析
- HTMLへの変換
- Markdownの表示
- TOCの自動生成
- TOCから見出しへの移動
- Nord Light Theme
- Nord Dark Theme
- Mermaid対応
- MathJax対応
- レスポンシブなレイアウト
- 基本的な表示設定

## 15. 将来的な機能

以下の機能については, 初期開発では必須とせず, 将来的な拡張として検討します.  

- PDF出力
- 印刷用レイアウト
- ファイルの関連付け
- ドラッグ&ドロップによるMarkdownファイルの読み込み
- コマンドラインからのファイル指定
- 最近開いたファイル
- 文書内検索
- 複数文書の管理
- 追加の表示設定

特にPDF出力については, Markdownの基本的な表示環境が完成した後に改めて設計します.  

## 16. 開発方針

本プロジェクトでは, 最初から全ての機能を実装するのではなく, Markdown Viewerとしての基本機能を完成させた後に段階的に機能を追加します.  
基本的な開発順序は以下を想定します.  

```text
1. Tauriプロジェクトを作成します.
        │
        ▼
2. MarkdownファイルをRustで読み込みます.
        │
        ▼
3. comrakを導入してGFMを解析します.
        │
        ▼
4. MarkdownからHTMLを生成します.
        │
        ▼
5. WebViewへHTMLを表示します.
        │
        ▼
6. 見出しからTOCを生成します.
        │
        ▼
7. TOCをWebViewへ表示します.
        │
        ▼
8. Nord Themeを実装します.
        │
        ▼
9. Mermaidを実装します.
        │
        ▼
10. MathJaxを実装します.
        │
        ▼
11. レスポンシブ対応や設定機能を整えます.
```

この順序で開発することで, 最初に「Markdownを読み込んで表示する」というViewerとしての最小構成を完成させ, その後にUIや追加機能を積み重ねていきます.  

## 17. 現時点での技術構成

現時点では, 以下の構成を採用します.  

| 分類 | 技術 / 方針 |
|:---|:---|
| 言語 | Rust |
| デスクトップフレームワーク | Tauri |
| 表示 | WebView |
| Markdownパーサ | comrak |
| Markdown仕様 | GFM |
| HTML | HTML |
| スタイル | CSS |
| UI制御 | JavaScript |
| テーマ | Nord Theme |
| テーマ切り替え | Light / Dark |
| 目次 | Rustで生成 |
| ダイアグラム | Mermaid |
| 数式 | MathJax |
| PDF | 後回し |

## 18. まとめ

本プロジェクトでは, Rust + Tauri + WebView + comrakを中心として, Markdown専用のViewerを開発します.  
Markdownの解析や文書構造の処理はRust側に担当させ, HTML/CSS/JavaScriptは表示とUIを担当します.  
特にTOCについてはRust側でMarkdown ASTから生成し, WebView側ではそのデータを表示する構成とします.  
これにより, **「文書を理解する処理」と「文書を見せる処理」**を分離し, シンプルで保守しやすい構成を目指します.  
最終的には, 普段使用しているMarkdownエディタで書いた `.md` ファイルをそのまま開き, ブラウザを使うことなく, 自分好みのデザインで快適に読むことができるMarkdown Viewerを実現します.  
PDF出力などの高度な機能は後回しとし, まずは **「Markdownを綺麗に読む」** という本来の目的を優先して開発を進めます.  
