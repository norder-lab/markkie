use serde::{Deserialize, Serialize};

#[derive(Clone, Serialize, Deserialize)]
pub struct AppOption {
    pub toc_level: String,
    pub theme_color: bool,
    pub is_page_num: bool,
    pub is_front_cover: bool,
}

impl AppOption {
    pub fn new() -> Self {
        Self {
            toc_level: String::from("4"),
            theme_color: false,
            is_page_num: false,
            is_front_cover: false,
        }
    }
}
