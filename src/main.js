const { invoke } = window.__TAURI__.core;

// ===== Variable =====

// screen status
let sidebar_opened = false;
let option_opened = false;

// sidebar
const sidebar = document.getElementById("sidebar");
const mini_sidebar = document.getElementById("mini-sidebar");

// 設定エリア
const option_area = document.getElementById("option-area");

// 設定ページ
const general_option = document.getElementById("general-option");
const exterior_option = document.getElementById("exterior-option");
const pdf_option = document.getElementById("pdf-option");

// 設定値
let toc_level = document.getElementById("toc-level").value;
let theme_color = document.getElementById("theme-color").checked; // trueはダークモードとする
let is_page_num = document.getElementById("is-page-num").checked;
let is_front_cover =  document.getElementById("is-front-cover").checked;

// ===== button variable =====

//  一般設定ボタン
const general_option_button = document.getElementById("general-option-button");
general_option_button.addEventListener("click", change_option_page_to_general);

// 外観設定ボタン
const exterior_option_button = document.getElementById("exterior-option-button");
exterior_option_button.addEventListener("click", change_option_page_to_exterior);

// PDF印刷設定ボタン
const pdf_option_button = document.getElementById("pdf-option-button");
pdf_option_button.addEventListener("click", change_option_page_to_pdf);


// オプションを開く
const option_open_button = document.getElementById("option-open-button");
option_open_button.addEventListener("click", open_option);

// オプションを閉じる
const option_close_button = document.getElementById("option-close-button");
option_close_button.addEventListener("click", close_option);

// オプションのセーブ
const option_save_button = document.getElementById("option-save-button");
option_save_button.addEventListener("click", save_option);


// サイドバーを開く
const open_sidebar_button = document.getElementById("open-sidebar-button");
open_sidebar_button.addEventListener("click", open_sidebar);

// サイドバーを閉じる
const close_sidebar_button = document.getElementById("close-sidebar-button");
close_sidebar_button.addEventListener("click", close_sidebar);

// サイズ変更の監視
window.addEventListener("resize", update_window_layout);

// ===== Start Run =====

constructor();
async function constructor() {
	// 設定データをロード
	await load_data();

	// 読み込んだ設定データを反映
	reflect_data();

	// ドキュメントを描画
	await render_markdown();

    // MathJaxを描画
    await render_mathjax();

    await render_mermaid();

	toc_setup();
}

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
async function save_option() {
	toc_level = document.getElementById("toc-level").value;
	theme_color = document.getElementById("theme-color").checked; // trueはダークモードとする
	is_page_num = document.getElementById("is-page-num").checked;
	is_front_cover =  document.getElementById("is-front-cover").checked;

	reflect_data();
	toc_setup();

	//Rustにデータをアップロード
	upload_data();
}

// データを反映
function reflect_data() {
	document.getElementById("toc-level").value = toc_level;
	document.getElementById("theme-color").checked = theme_color;
	document.getElementById("is-page-num").checked = is_page_num;
	document.getElementById("is-front-cover").checked = is_front_cover;

	if(theme_color) {
		set_dark_nord_theme();
	} else {
		set_light_nord_theme();
	}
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

// Tocのセットアップをする
function toc_setup() {
	const headers = search_headers();		// ヘッダーを探索
	add_toc(headers);						// 目次を作成
}

// ヘッダを検索する
function search_headers() {
	const contentElements = document.getElementById("doc-content");
	let headList = [];
	for(const child of contentElements.children) {
		for(let i=1; i<=toc_level; i++) {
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
		for(let i=1; i<=toc_level; i++) {
			if(token.nodeName == "H"+i) {
				toc.innerHTML += "<a class=\"toc" + i + "\" href=\"#" + token.id + "\">" + token.textContent + "</a>";
			}
		}
	}
}

// 設定ページを切り替える
function change_option_page_to_general() {
	general_option.style.display = "flex";
	exterior_option.style.display = "none";
	pdf_option.style.display = "none";
}
function change_option_page_to_exterior() {
	general_option.style.display = "none";
	exterior_option.style.display = "flex";
	pdf_option.style.display = "none";
}
function change_option_page_to_pdf() {
	general_option.style.display = "none";
	exterior_option.style.display = "none";
	pdf_option.style.display = "flex";
}

// ドキュメントを描画
async function render_markdown() {
	const html = await window.__TAURI__.core.invoke("get_html_text");
    const content = document.getElementById("doc-content");

    content.innerHTML = html;
}

async function render_mathjax() {

    const content = document.getElementById("doc-content");

    await MathJax.startup.promise;
    content.querySelectorAll('[data-math-style]').forEach(el => {
        const isDisplay = el.getAttribute('data-math-style') === 'display';
        const mathNode = MathJax.tex2chtml(el.textContent, { display: isDisplay });
        el.replaceWith(mathNode);
    });
    MathJax.startup.document.clear();
    MathJax.startup.document.updateDocument();
}

async function render_mermaid() {
    const content = document.getElementById("doc-content");

    const mermaidNodes = content.querySelectorAll('code.language-mermaid');
    if (mermaidNodes.length > 0 && window.mermaid) {
        await window.mermaid.run({
            nodes: mermaidNodes
        });
    }
}

// データをロードする
async function load_data() {
	const option_value = await window.__TAURI__.core.invoke("get_option_value");

	toc_level = option_value.toc_level;
	theme_color = option_value.theme_color;
	is_page_num = option_value.is_page_num;
	is_front_cover = option_value.is_front_cover;
}

// データをアップロード
function upload_data() {
	window.__TAURI__.core.invoke("set_option_value", {
		value: {
			toc_level: toc_level,
			theme_color: theme_color,
			is_page_num: is_page_num,
			is_front_cover: is_front_cover,
		},
	});
}
