const { invoke } = window.__TAURI__.core;

const html = await window.__TAURI__.core.invoke("get_html_text");

document.getElementById("doc-content").innerHTML = html;

// ヘッダを検索する
function searchHeads() {
	const contentElements = document.getElementById("contents").children;
	let headList = [];
	for(const child of contentElements) {
		for(let i=1; i<=tocDepth.value; i++) {
			if(child.nodeName == "H"+i) {
				headList.push(child);
			}
		}
	}
	return headList;
}

// 目次をTocContentsに追加する
function addTocContents(headList) {
	tocContent.innerHTML = "";
	for(const token of headList) {
		for(let i=1; i<=tocDepth.value; i++) {
			if(token.nodeName == "H"+i) {
				tocContent.innerHTML += "<a href=\"#" + token.id + "\"><p class=\"toc" + i + "\">" + token.textContent + "</p></a>";
			}
		}
	}
}
