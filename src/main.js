const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { spawn } = require('child_process');

const REPO = 'stivenft202/biblia-comparativa';
let mainWindow = null;

function compareVersions(a, b) {
  const pa = String(a).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#141a26',
    autoHideMenuBar: true,
    title: 'Biblia Comparativa',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle('app:get-info', async () => ({
  version: app.getVersion(),
  platform: process.platform,
  packaged: app.isPackaged,
  repo: REPO
}));

// Actualizador probado en Bug Report Studio v0.1.7: descarga el ZIP de la
// release, se cierra, instala invisible vía VBS y reabre sola.
ipcMain.handle('update:check', async () => {
  const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'BibliaComparativa' }
  });
  if (response.status === 404) throw new Error('No encontré releases publicados todavía.');
  if (!response.ok) throw new Error(`GitHub respondió ${response.status}.`);
  const release = await response.json();
  const asset = (release.assets || []).find((a) => /win32-x64\.zip$/i.test(a.name))
    || (release.assets || []).find((a) => /\.zip$/i.test(a.name));
  return {
    currentVersion: app.getVersion(),
    latestVersion: String(release.tag_name || '').replace(/^v/, ''),
    hasUpdate: compareVersions(release.tag_name, app.getVersion()) > 0,
    releaseName: release.name || release.tag_name,
    releaseUrl: release.html_url,
    notes: release.body || '',
    asset: asset ? { name: asset.name, url: asset.browser_download_url, size: asset.size } : null
  };
});

ipcMain.handle('update:install', async (event, payload) => {
  if (process.platform !== 'win32' || !app.isPackaged) {
    throw new Error('La instalación automática funciona en la app empaquetada para Windows.');
  }
  if (!payload?.asset?.url || !/\.zip$/i.test(payload.asset.name)) {
    throw new Error('La actualización debe publicarse como ZIP de la app portable.');
  }
  const tempDir = path.join(app.getPath('temp'), 'biblia-comparativa-update-' + Date.now());
  await fs.mkdir(tempDir, { recursive: true });
  const zipPath = path.join(tempDir, 'update.zip');
  event.sender.send('update:progress', { message: 'Descargando actualización…' });
  const response = await fetch(payload.asset.url, { headers: { 'User-Agent': 'BibliaComparativa' } });
  if (!response.ok) throw new Error(`No se pudo descargar la actualización (${response.status}).`);
  await fs.writeFile(zipPath, Buffer.from(await response.arrayBuffer()));

  const appDir = path.dirname(process.execPath);
  const exeName = path.basename(process.execPath);
  const scriptPath = path.join(tempDir, 'actualizar.cmd');
  const launcherPath = path.join(tempDir, 'actualizar.vbs');
  const extractDir = path.join(tempDir, 'extracted');
  const logPath = path.join(app.getPath('temp'), 'biblia-comparativa-update.log');
  const q = (value) => String(value).replace(/"/g, '');
  const script = [
    '@echo off',
    'setlocal EnableExtensions',
    `set "ZIP=${q(zipPath)}"`,
    `set "EXTRACT=${q(extractDir)}"`,
    `set "APPDIR=${q(appDir)}"`,
    `set "EXENAME=${q(exeName)}"`,
    `set "LOG=${q(logPath)}"`,
    'echo [%date% %time%] Iniciando actualizacion >> "%LOG%"',
    'ping -n 6 127.0.0.1 >nul',
    ':closed',
    'echo [%date% %time%] App cerrada, extrayendo >> "%LOG%"',
    'if not exist "%EXTRACT%" mkdir "%EXTRACT%"',
    'tar -xf "%ZIP%" -C "%EXTRACT%" >> "%LOG%" 2>&1',
    'if errorlevel 1 powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -LiteralPath $env:ZIP -DestinationPath $env:EXTRACT -Force" >> "%LOG%" 2>&1',
    'set "SRC="',
    'for /r "%EXTRACT%" %%F in (%EXENAME%) do if not defined SRC if exist "%%F" set "SRC=%%~dpF"',
    'if not defined SRC goto reopen',
    'echo [%date% %time%] Copiando desde %SRC% >> "%LOG%"',
    'robocopy "%SRC%." "%APPDIR%" /E /R:10 /W:1 /NFL /NDL /NJH /NJS >> "%LOG%" 2>&1',
    'echo [%date% %time%] Robocopy termino con codigo %errorlevel% >> "%LOG%"',
    'if exist "%APPDIR%\\BibliaComparativa-win32-x64\\%EXENAME%" rd /s /q "%APPDIR%\\BibliaComparativa-win32-x64"',
    ':reopen',
    'echo [%date% %time%] Reabriendo la app >> "%LOG%"',
    'start "" "%APPDIR%\\%EXENAME%"',
    'endlocal',
    ''
  ].join('\r\n');
  await fs.writeFile(scriptPath, script, 'utf8');
  const launcher = 'CreateObject("WScript.Shell").Run "cmd.exe /c ""' + scriptPath + '""", 0, False\r\n';
  await fs.writeFile(launcherPath, launcher, 'utf8');
  event.sender.send('update:progress', { message: 'Instalando y reiniciando…' });
  const child = spawn('wscript.exe', [launcherPath], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true
  });
  child.unref();
  setTimeout(() => app.quit(), 800);
  return { ok: true };
});
