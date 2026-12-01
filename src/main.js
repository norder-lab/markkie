const { invoke } = window.__TAURI__.core;

fetch('./data/html-data.html')
	.then(responce => responce.text())
	.then(html => {
		document.getElementById('doc-content').innerHTML = html; // doc-content divにhtmlの内容を設定
	});
