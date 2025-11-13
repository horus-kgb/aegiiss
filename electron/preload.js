const { contextBridge } = require('electron');

// Expose protected methods that allow the renderer process to use
// the capabilities provided by Electron
contextBridge.exposeInMainWorld('electron', {
  platform: process.platform,
  versions: process.versions,
  
  // You can add custom IPC methods here as needed
  // Example:
  // openDialog: () => ipcRenderer.invoke('dialog:open'),
});

console.log('Electron preload script loaded');

