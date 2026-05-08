import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  initAdapter: (config: { adapter: string; apiKey: string; model?: string }) =>
    ipcRenderer.invoke('init-adapter', config),
  sendMessage: (msg: { content: string }) => ipcRenderer.invoke('send-message', msg),
  clearHistory: () => ipcRenderer.invoke('clear-history'),
  listAdapters: () => ipcRenderer.invoke('list-adapters'),
});
