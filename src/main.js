const { invoke } = window.__TAURI__.core;

fetch('./data/html-data.html')
  .then(response => {
    console.log('Status Code:', response.status); // ← ここが 404 とかになってないか？
    console.log('Is OK?:', response.ok);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.text();
  })
  .then(html => {
    console.log('読み込んだHTML:', html); // ← 中身が取れてるか確認
		document.getElementById('doc-content').innerHTML = html;
  })
  .catch(error => {
    console.error('Fetchエラー:', error);
  });
