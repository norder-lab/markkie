// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::env;
use comrak::{markdown_to_html, Options};
use std::path::PathBuf;
use std::ffi::OsStr;

enum AppErr {
    FileIsNotExists,
    FileIsNotMarkdown,
}

fn main() {
    let args: Vec<String> = env::args().collect();
    markdown_viewer_lib::run();
}

// 文字列パスからMarkdownパスを取得する
fn get_md_file_path(path :&str) -> Result<PathBuf, AppErr> {
    let md_file_path: PathBuf = PathBuf::from(path);

    if !md_file_path.is_file() { // ファイルが存在するか
        return Err(AppErr::FileIsNotExists);
    } else if md_file_path.extension() != Some(OsStr::new("md")) { // markdownファイルかどうか
        return Err(AppErr::FileIsNotMarkdown);
    }

    Ok(md_file_path)
}

// Markdownファイルから文字列を抽出する

// Markdown文字列からHTML文字列に変換する

// HTML文字列からHTMLファイルに書き込みする

