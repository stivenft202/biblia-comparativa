const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bibliaApp', {
  getInfo: () => ipcRenderer.invoke('app:get-info'),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  installUpdate: (payload) => ipcRenderer.invoke('update:install', payload),
  onUpdateProgress: (callback) => ipcRenderer.on('update:progress', (_event, data) => callback(data))
});
