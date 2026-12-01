const { invoke } = window.__TAURI__.core;

// ===== Variable =====

    // scroll amount
let scroll_amount = 0;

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
let font_size = document.getElementById("font-size").value;
let theme_color = document.getElementById("theme-color").checked; // trueはダークモードとする
let is_page_num = document.getElementById("is-page-num").checked;
let is_use_page_break =  document.getElementById("is-use-page-break").checked;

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

// リロード検知
window.addEventListener('pagehide', page_reload);

// ===== Start Run =====

constructor();
async function constructor() {
    // 設定データをロード
    await load_data();

    // ローディング画面のカラースキーム対応のため
    if(theme_color) {
        set_theme_style("dark-nord-theme.css");
    } else {
        set_theme_style("light-nord-theme.css");
    }

    // ドキュメントを描画
    await render_markdown();

    // MathJaxを描画
    await render_mathjax();

    // Mermaidを描画
    await render_mermaid();

    // 読み込んだ設定データを反映
    reflect_data();

    toc_setup();

    document.getElementById("loading-screen").style.display = "none";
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
    font_size = document.getElementById("font-size").value;
    theme_color = document.getElementById("theme-color").checked; // trueはダークモードとする
    is_page_num = document.getElementById("is-page-num").checked;
    is_use_page_break = document.getElementById("is-use-page-break").checked;

    reflect_data();
    toc_setup();

    //Rustにデータをアップロード
    upload_data();
}

// リロードしたとき, スクロール量を保存してアップロード
async function page_reload() {
    scroll_amount = document.getElementById("doc-area").scrollTop;
    await upload_data();
}

// データを反映
function reflect_data() {
    document.getElementById("toc-level").value = toc_level;
    document.getElementById("font-size").value = font_size;
    document.getElementById("theme-color").checked = theme_color;
    document.getElementById("is-page-num").checked = is_page_num;
    document.getElementById("is-use-page-break").checked = is_use_page_break;

    document.documentElement.style.fontSize = `${font_size}px`;

    if(theme_color) {
        set_theme_style("dark-nord-theme.css");
    } else {
        set_theme_style("light-nord-theme.css");
    }

    if(is_page_num) {
        set_style("pdf-page-num", "enable-page-num.css");
    } else {
        set_style("pdf-page-num", "disable-page-num.css");
    }

    if(is_use_page_break) {
        document.getElementById("doc-content").removeAttribute("is-use-page-break", "false");
        document.getElementById("doc-content").setAttribute("is-use-page-break", "true");
    } else {
        document.getElementById("doc-content").removeAttribute("is-use-page-break", "true");
        document.getElementById("doc-content").setAttribute("is-use-page-break", "false");
    }

    const docArea = document.getElementById("doc-area");
    if (docArea) {
        // 次の描画フレームまで遅延させて確実に適用
        requestAnimationFrame(() => {
            docArea.scrollTop = Number(scroll_amount);
        });
    }

    update_window_layout();

}

// cssのスタイルファイルを変更する
function set_theme_style(css_path) {
    set_style("theme-style", css_path)
}

function set_style(id, css_path) {
    document.getElementById(id).href = css_path;
}

// ウィンドウの大きさによってレイアウトを変更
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
    
    const elements = content.querySelectorAll('[data-math-style]');
    for (const el of elements) {
        const isDisplay = el.getAttribute('data-math-style') === 'display';
        const mathNode = await MathJax.tex2chtmlPromise(el.textContent, { display: isDisplay });
        el.replaceWith(mathNode);
    }
    
    MathJax.startup.document.clear();
    MathJax.startup.document.updateDocument();
}

async function render_mermaid() {
    const content = document.getElementById("doc-content");
    const mermaidNodes = content.querySelectorAll('code.language-mermaid');
    
    if (mermaidNodes.length === 0 || !window.mermaid) return;

    for (const node of mermaidNodes) {
        try {
            await window.mermaid.run({
                nodes: [node]
            });
        } catch (error) {
            console.error("Mermaid render error:", error);
            
            // コケたノードだけエラー表示に差し替えて全体を止めない
            const errorBlock = document.createElement("pre");
            errorBlock.className = "mermaid-error";
            errorBlock.style.cssText = "color: #ff5555; border: 1px dashed #ff5555; padding: 8px; font-size: 12px; white-space: pre-wrap;";
            errorBlock.textContent = `Mermaid Syntax Error:\n${error.message || error}`;
            node.replaceWith(errorBlock);
        }
    }
}


// データをロードする
async function load_data() {
    const option_value = await window.__TAURI__.core.invoke("get_option_value");

    toc_level = option_value.toc_level;
    font_size = option_value.font_size;
    theme_color = option_value.theme_color;
    is_page_num = option_value.is_page_num;
    is_use_page_break = option_value.is_use_page_break;
    scroll_amount = option_value.scroll_amount;
    sidebar_opened = option_value.sidebar_opened;
}

// データをアップロード
async function upload_data() {
    await window.__TAURI__.core.invoke("set_option_value", {
        value: {
            toc_level: toc_level,
            font_size: font_size,
            theme_color: theme_color,
            is_page_num: is_page_num,
            is_use_page_break: is_use_page_break,
            scroll_amount: scroll_amount,
            sidebar_opened: sidebar_opened,
        },
    });
}
