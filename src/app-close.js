const { getCurrentWindow } = window.__TAURI__.window;

const win = getCurrentWindow();

document.getElementById('app-close-button')?.addEventListener('click', function() {
    win.close()
});
