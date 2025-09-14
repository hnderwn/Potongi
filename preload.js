const { contextBridge, ipcRenderer } = require('electron');

// Ekspos API ke tampilan web.
// `ffmpegAPI` adalah nama object yang bisa diakses di `index.html`.
// Di dalamnya ada method `convert` yang akan memanggil `run-ffmpeg-convert` di `main.js`.
contextBridge.exposeInMainWorld('ffmpegAPI', {
  // Method untuk menampilkan dialog file native
  selectVideoFile: () => ipcRenderer.invoke('show-open-dialog'),
  // Method BARU untuk mendapatkan path default dari main process
  getDefaultSavePath: (inputPath, format) => ipcRenderer.invoke('get-default-save-path', inputPath, format),
  // Method BARU untuk menyimpan file output
  saveVideoFile: (defaultPath) => ipcRenderer.invoke('show-save-dialog', defaultPath),
  // Method untuk konversi file
  convert: (inputPath, format) => ipcRenderer.invoke('run-ffmpeg-convert', inputPath, format),
});
