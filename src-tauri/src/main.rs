// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::env;
use comrak::{markdown_to_html, Options};
use std::path::PathBuf;
use std::ffi::OsStr;
use std::fs;
use std::fs::File;
use std::io::Read;

enum AppErr {
    FileIsNotExists,
    FileIsNotMarkdown,
    FileRead(std::io::Error),
    FileWrite(std::io::Error),
}

fn main() {
    let args: Vec<String> = env::args().collect();

    markdown_viewer_lib::run();
}

// 文字列パスからMarkdownファイルを読み込む
fn load_md_file(path_text :&str) -> Result<File, AppErr> {
    let file_path: PathBuf = PathBuf::from(path_text);

    if !file_path.is_file() { // ファイルが存在するか
        return Err(AppErr::FileIsNotExists);
    } else if file_path.extension() != Some(OsStr::new("md")) { // markdownファイルかどうか
        return Err(AppErr::FileIsNotMarkdown);
    }

    // fileを読み込む
    let file: File = File::open(path_text).unwrap();

    Ok(file)
}

// Markdownファイルから文字列を抽出する
fn read_md_text(file: &mut File) -> Result<String, AppErr> {
    let mut content = String::new();

    match file.read_to_string(&mut content) {
        Ok(_) => (),
        Err(e) => return Err(AppErr::FileRead(e)),
    }

    Ok(content)
}

// Markdown文字列からHTML文字列に変換する
fn convert_from_md_to_html(md_text: &str) -> Result<String, AppErr> {
    // GFM用のオプションを設定
    let mut options = Options::default();
    
    // GFMで有効な拡張機能を一括（または個別に）有効化
    options.extension.strikethrough = true;   // ~~打ち消し線~~
    options.extension.tagfilter = true;       // <script> などの自動フィルター
    options.extension.table = true;           // テーブル
    options.extension.autolink = true;        // URLの自動リンク化
    options.extension.tasklist = true;        // [ ] タスクリスト
    options.extension.superscript = true;     // 上付き文字

    Ok(markdown_to_html(md_text, &options))
}

// HTML文字列からHTMLファイルに書き込みする
fn write_html_text(html_text: &str) -> Result<(), AppErr> {
    const HTML_PATH_TEXT: &str = "../../data/html_data.html";

    let file_path: PathBuf = PathBuf::from(HTML_PATH_TEXT);

    if !file_path.is_file() { // ファイルが存在するか
        return Err(AppErr::FileIsNotExists);
    }

    match fs::write(HTML_PATH_TEXT, html_text) {
        Ok(_) => Ok(()),
        Err(e) => Err(AppErr::FileWrite(e)),
    }
}











