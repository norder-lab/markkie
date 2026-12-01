use comrak::{markdown_to_html, Options};
use std::env;
use std::path::PathBuf;
use std::ffi::OsStr;
use std::fs::File;
use std::io::Read;

pub enum AppErr {
    NotEnoughArguments,
    OverArguments,
    FileIsNotExists,
    FileIsNotMarkdown,
    FileRead(std::io::Error),
}

pub struct App { }

impl App {

    pub fn new() -> Self {
        Self { }
    }

    pub fn get_html_text(&self) -> Result<String, AppErr> {
        // コマンドライン引数を読み込み
        let args: Vec<String> = env::args().collect();

        // コマンドライン引数のエラー処理
        if args.len() <= 1 { // コマンドライン引数の数が足りない場合
            return Err(AppErr::NotEnoughArguments);
        }

        let md_path_text: &str = &args[1];
        let md_file: File = self.load_md_file(md_path_text)?;
        let md_text: &str = &self.read_md_text(md_file)?;
        let html_text: String = self.convert_from_md_to_html(md_text)?;

        Ok(html_text)
    }

    // 文字列パスからMarkdownファイルを読み込む
    pub fn load_md_file(&self, path_text :&str) -> Result<File, AppErr> {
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
    pub fn read_md_text(&self, mut file: File) -> Result<String, AppErr> {
        let mut content = String::new();

        match file.read_to_string(&mut content) {
            Ok(_) => (),
            Err(e) => return Err(AppErr::FileRead(e)),
        }

        Ok(content)
    }

    // Markdown文字列からHTML文字列に変換する
    pub fn convert_from_md_to_html(&self, md_text: &str) -> Result<String, AppErr> {
        // GFM用のオプションを設定
        let mut options = Options::default();
        
        // GFMで有効な拡張機能を一括（または個別に）有効化
        options.extension.strikethrough = true;   // ~~打ち消し線~~
        options.extension.table = true;           // テーブル
        options.extension.autolink = true;        // URLの自動リンク化
        options.extension.tasklist = true;        // [ ] タスクリスト
        options.extension.alerts = true;          // アラート機能を有効化
        options.extension.math_dollars = true;    // MathJaxを有効化
        options.extension.header_id_prefix = Some(String::from("")); // ヘッダーにidを付ける
        options.render.r#unsafe = true;           // 生のHTML出力を許可

        let html_text: String = markdown_to_html(md_text, &options);

        Ok(html_text)
    }

}

