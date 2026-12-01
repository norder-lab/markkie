const { invoke } = window.__TAURI__.core;

// ===== Start Running =====

// ドキュメントを描画
const html = await window.__TAURI__.core.invoke("get_html_text");
document.getElementById("doc-content").innerHTML = html;

const headers = search_headers();		// ヘッダーを探索
add_toc(headers);						// 目次を作成

// ===== Variable =====

// status
let sidebar_opened = false;
let option_opened = false;

// sidebar
const sidebar = document.getElementById("sidebar");
const mini_sidebar = document.getElementById("mini-sidebar");

// option
const option_area = document.getElementById("option-area");

// button

// サイドバーを開く
const open_sidebar_button = document.getElementById("open-sidebar-button");
open_sidebar_button.addEventListener("click", open_sidebar);

// サイドバーを閉じる
const close_sidebar_button = document.getElementById("close-sidebar-button");
close_sidebar_button.addEventListener("click", close_sidebar);

// オプションを開く
const option_open_button = document.getElementById("option-open-button");
option_open_button.addEventListener("click", open_option);

// オプションを閉じる
const option_close_button = document.getElementById("option-close-button");
option_close_button.addEventListener("click", close_option);

// オプションのセーブ
const option_save_button = document.getElementById("option-save-button");
option_save_button.addEventListener("click", save_option);

// サイズ変更の監視
window.addEventListener("resize", update_window_layout);

// ===== Function =====

// サイドバーを開く
function open_sidebar() {
	sidebar_opened = true;
	sidebar.style.display = "flex";
	mini_sidebar.style.display = "none";
}

// サイドバーを閉じる
function close_sidebar() {
	sidebar_opened = false;
	sidebar.style.display = "none"; 
	mini_sidebar.style.display = "flex";
}

// オプションを開く
function open_option() {
	option_opened = true;
	option_area.style.display = "flex";
}

// オプションを閉じる
function close_option() {
	option_opened = false;
	option_area.style.display = "none";
}

// オプション項目をセーブして反映
function save_option() {
}

// light-nordのテーマに設定
function set_light_nord_theme() {
	set_style("light-nord-theme.css");
}

// dark-nordのテーマに設定
function set_dark_nord_theme() {
	set_style("dark-nord-theme.css");
}

// cssのスタイルファイルを変更する
function set_style(css_path) {
	document.getElementById("theme-style").href = css_path;
}

// ウィンドウの大きさによってレイアウトを変更
update_window_layout(); // 起動時に一度実行
function update_window_layout() {
	if(window.innerWidth <= 1200) {
		sidebar.style.display = "none"; 
		mini_sidebar.style.display = "none";
	} else {
		if(sidebar_opened) { open_sidebar(); }
		else { close_sidebar(); }
	}
}

// ヘッダを検索する
function search_headers() {
	const contentElements = document.getElementById("doc-content").children;
	let headList = [];
	for(const child of contentElements) {
		for(let i=1; i<=4; i++) {
			if(child.nodeName == "H"+i) {
				headList.push(child);
			}
		}
	}
	return headList;
}

// 目次をTocに追加する
function add_toc(headList) {
	const toc = document.getElementById("toc-area");
	toc.innerHTML = "";
	for(const token of headList) {
		for(let i=1; i<=4; i++) {
			if(token.nodeName == "H"+i) {
				toc.innerHTML += "<a href=\"#" + token.id + "\"><p class=\"toc" + i + "\">" + token.textContent + "</p></a>";
			}
		}
	}
}
