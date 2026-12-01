use serde::{Deserialize, Serialize};

#[derive(Clone, Serialize, Deserialize)]
pub struct AppOption {
    pub toc_level: String,
    pub font_size: String,
    pub theme_color: bool,
    pub is_page_num: bool,
    pub is_use_page_break: bool,
    pub scroll_amount: f64,
    pub sidebar_opened: bool,
}

impl AppOption {
    pub fn new() -> Self {
        Self {
            toc_level: String::from("4"),
            font_size: String::from("16"),
            theme_color: false,
            is_page_num: true,
            is_use_page_break: true,
            scroll_amount: 0.0,
            sidebar_opened: false,
        }
    }
}
