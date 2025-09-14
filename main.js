const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path'); // Path module ada di sini, jadi bisa dipakai
const { spawn } = require('child_process');
const fs = require('fs');

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ==============================================================================
// Logika untuk menampilkan dialog file (input dan output)
// ==============================================================================

// Handler untuk menampilkan dialog file input
ipcMain.handle('show-open-dialog', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Videos', extensions: ['mp4', 'mov', 'avi', 'mkv', 'webm'] }],
  });

  if (result.canceled) {
    return null;
  }

  return result.filePaths[0];
});

// Handler BARU untuk membuat path default
ipcMain.handle('get-default-save-path', async (event, inputPath, format) => {
  // Gunakan path.dirname untuk mendapatkan folder dari inputPath
  const dir = path.dirname(inputPath);
  const defaultName = `converted_video.${format}`;
  // Gabungkan path folder dan nama file baru
  return path.join(dir, defaultName);
});

// Handler BARU untuk menampilkan dialog simpan file output
ipcMain.handle('show-save-dialog', async (event, defaultPath) => {
  const result = await dialog.showSaveDialog({
    defaultPath: defaultPath,
    filters: [{ name: 'All Files', extensions: ['*'] }],
  });

  if (result.canceled) {
    return null;
  }

  return result.filePath;
});

// ==============================================================================
// Logika utama untuk menjalankan FFmpeg
// ==============================================================================

// Handler untuk menjalankan konversi
ipcMain.handle('run-ffmpeg-convert', async (event, inputPath, outputPath) => {
  try {
    const ffmpegPath = 'ffmpeg';
    const ffmpegArgs = ['-i', inputPath, '-vf', 'scale=640:-1', '-crf', '23', outputPath];

    const ffmpeg = spawn(ffmpegPath, ffmpegArgs);

    let output = '';

    ffmpeg.stderr.on('data', (data) => {
      output += data.toString();
      console.log(`FFmpeg: ${data}`);
    });

    return new Promise((resolve, reject) => {
      ffmpeg.on('close', (code) => {
        if (code === 0) {
          resolve(`Konversi berhasil! Hasilnya ada di ${outputPath}`);
        } else {
          reject(`Konversi gagal dengan kode ${code}. Output: ${output}`);
        }
      });
    });
  } catch (error) {
    return `Error: ${error.message}`;
  }
});
