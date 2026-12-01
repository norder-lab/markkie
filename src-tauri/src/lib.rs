// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

mod app;
use app::App;
use app::AppErr;

mod app_option;
use app_option::AppOption;

use std::sync::Mutex;

struct AppState{
    option: Mutex<AppOption>,
}

#[tauri::command]
fn get_html_text() -> String {
    let app = App::new();
    match app.get_html_text() {
        Ok(html_text) => html_text,
        Err(AppErr::NotEnoughArguments) => String::from("<p>Error: 引数が足りません</p>"),
        Err(AppErr::OverArguments) => String::from("<p>Error: 引数が多すぎます</p>"),
        Err(AppErr::FileIsNotExists) => String::from("<p>Error: ファイルが存在しません</p>"),
        Err(AppErr::FileIsNotMarkdown) => String::from("<p>Error: ファイルがMarkdown文書ではありません</p>"),
        Err(AppErr::FileRead(_)) => String::from("<p>Error: ファイルの読み込みに失敗しました</p>"),
    }
}

#[tauri::command]
fn get_option_value(state: tauri::State<AppState>) -> AppOption {
    state.option.lock().unwrap().clone()
}

#[tauri::command]
fn set_option_value(state: tauri::State<AppState>, value: AppOption,) {
    *state.option.lock().unwrap() = value;
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState { option: Mutex::new(AppOption::new()), })
        .invoke_handler(tauri::generate_handler![ get_html_text, get_option_value, set_option_value ])
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

