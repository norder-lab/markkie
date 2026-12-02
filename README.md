# markkie  

初回更新日: 2026/12/02(水)  
最終更新日: 2026/12/02(水)  

![](./images/sample.png)  

## 1. 概要  

本資料では, Tauri + Rust で構築された Markdown 閲覧専用のデスクトップアプリケーション `markkie` の概要, 機能, 構成および利用手順をまとめます.  

`markkie` は, Markdown を書くエディタや執筆環境はそのままに, **「読むための環境」**を快適に整えることを目的としています.  


## 2. 主な機能  

### 2.1. GFM(GitHub Flavored Markdown)対応  

Rust 製パーサの `comrak` を使用し, 以下の拡張記法に対応しています.  

- テーブル  
- 打ち消し線(`~~text~~`)  
- タスクリスト(`- [ ]` / `- [x]`)  
- URL の自動リンク化  
- アラート記法(Alerts)  
- 生の HTML の埋め込み  

### 2.2. 数式・ダイアグラムの描画  

- **MathJax:** `$ ... $` / `$$ ... $$` 形式の数式をレンダリングします.  
- **Mermaid:** `mermaid` コードブロックをダイアグラムとして描画します. 構文エラー時は該当ブロックのみエラー表示になります.  

### 2.3. 目次(TOC)サイドバー  

- 見出しから目次を自動生成し, クリックで該当セクションへ移動できます.  
- ウィンドウ幅が `1200px` 以下の場合は自動で非表示になります.  

### 2.4. テーマ・表示設定  

- Nord Theme をベースとした Light / Dark テーマの切り替えに対応しています.  
- フォントサイズを `8px` から `32px` の範囲で調整できます.  
- 目次に含める見出しレベルを `0` から `6` の範囲で設定できます.  
- リロード時にスクロール位置を保持します.  

### 2.5. PDF 印刷最適化  

- A4 サイズ向けの印刷用スタイルシート(`@media print`)を備えています.  
- 設定画面(`PDF Printing`)から, ページ番号表示の有無を切り替えられます.  
- 設定画面(`PDF Printing`)から, `<div page-break></div>` による任意改ページの有効・無効を切り替えられます.  


## 3. 技術スタック  

| 区分 | 使用技術 |  
| :--- | :--- |  
| アプリケーションフレームワーク | Tauri v2 |  
| バックエンド | Rust(`comrak`, `serde`, `serde_json`, `tauri-plugin-opener`)|  
| フロントエンド | Vanilla HTML / CSS / JavaScript |  
| 数式・ダイアグラム | MathJax(v4), Mermaid(CDN)|  
| デザイン | Nord Theme ベース(Light / Dark)|  


## 4. ディレクトリ構成  

```text  
markkie/  
├── docs/  
│   └── design.md        # 基本設計書  
├── sample-data/  
│   ├── sample.md        # サンプル Markdown  
│   └── sample2.md       # サンプル Markdown  
├── src/                 # フロントエンド(HTML / CSS / JS / assets)  
│   ├── index.html  
│   ├── main.js  
│   ├── app-close.js  
│   └── *.css  
├── src-tauri/           # Tauri / Rust バックエンド  
│   ├── Cargo.toml  
│   ├── tauri.conf.json  
│   └── src/  
└── package.json  
```  


## 5. 前提条件  

ビルドおよび開発には, 以下のソフトウェア・環境が必要です.  

- Rust / Cargo  
- Tauri v2 の前提環境


## 6. ビルド  

以下のコマンドを実行し, アプリケーションをビルドします.  

```bash  
cargo-tauri dev build  
```  


## 7. 実行方法  

`markkie` は, コマンドラインの第 1 引数で `.md` ファイルのパスを受け取って表示する仕様です.  
ビルド済みバイナリに Markdown ファイルを渡して実行します.  

```bash  
markkie path/to/file.md  
```  

> [!NOTE]  
> 引数がない場合や `.md` 以外のファイルを指定した場合は, 画面上にエラーメッセージが表示されます.  


## 8. 開発方法  

以下のコマンドを実行し, 開発サーバーを起動します.  

```bash  
npm run tauri dev  
```  

> [!TIP]  
> 開発時にサンプルファイルを表示したい場合は, 起動コマンドの引数として `.md` ファイル(例: `sample-data/sample.md`)が渡るように指定してください.  


## 9. 関連ドキュメント  

- [基本設計書(`docs/design.md`)](docs/design.md)  


## 10. 参考  

- [crates.io, comrak(2026/12/02閲覧)](https://crates.io/crates/comrak)  
- [Rust, Rust Programming Language(2026/12/02閲覧)](https://www.rust-lang.org/)  
- [Node.js, Node.js(2026/12/02閲覧)](https://nodejs.org/)  
- [Tauri, Prerequisites(2026/12/02閲覧)](https://v2.tauri.app/start/prerequisites/)  
