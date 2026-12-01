const { invoke } = window.__TAURI__.core;

const html = await window.__TAURI__.core.invoke("get_html_text");

document.getElementById("doc-content").innerHTML = html;

add_toc(search_headers());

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

// sidebar
const opened_sidebar = document.getElementById("opened-sidebar");
const closed_sidebar = document.getElementById("closed-sidebar");

// button
const open_sidebar_button = document.getElementById("open-button");
const close_sidebar_button = document.getElementById("close-button");

// サイドバーを開く
open_sidebar_button.addEventListener("click", function() {
	opened_sidebar.style.display = "flex";
	closed_sidebar.style.display = "none";
});

// サイドバーを閉じる
close_sidebar_button.addEventListener("click", function() {
	opened_sidebar.style.display = "none";
	closed_sidebar.style.display = "flex";
});
