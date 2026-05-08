import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import { createAdapter } from '@mono/ai-agent-adapters';
import { AIAdapter, Message } from '@mono/ai-agent-adapters';

let mainWindow: BrowserWindow | null = null;
let currentAdapter: AIAdapter | null = null;
let messageHistory: Message[] = [];

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Open DevTools in development
  // mainWindow.webContents.openDevTools();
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

// IPC handler: select folder
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory'],
  });
  return result.canceled ? null : result.filePaths[0];
});

// IPC handler: initialize adapter
ipcMain.handle('init-adapter', async (_event, { adapter, apiKey, model }) => {
  try {
    if (currentAdapter) {
      await currentAdapter.dispose();
    }
    currentAdapter = createAdapter(adapter, { apiKey, model });
    await currentAdapter.initialize({ apiKey, model });
    messageHistory = [];
    return { success: true, displayName: currentAdapter.displayName };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
});

// IPC handler: send message
ipcMain.handle('send-message', async (_event, { content }) => {
  try {
    if (!currentAdapter) {
      return { success: false, error: 'Adapter not initialized' };
    }

    messageHistory.push({ role: 'user', content });
    const response = await currentAdapter.sendMessage(messageHistory);
    messageHistory.push({ role: 'assistant', content: response.content });

    return {
      success: true,
      content: response.content,
      usage: response.usage,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
});

// IPC handler: clear history
ipcMain.handle('clear-history', async () => {
  messageHistory = [];
  return { success: true };
});

// IPC handler: get adapters list
ipcMain.handle('list-adapters', async () => {
  return [
    { name: 'openai', displayName: 'OpenAI', description: 'OpenAI GPT API adapter' },
    { name: 'claude', displayName: 'Claude', description: 'Anthropic Claude API adapter' },
    { name: 'gemini', displayName: 'Gemini', description: 'Google Gemini API adapter' },
    { name: 'kimi', displayName: 'Kimi', description: 'Moonshot Kimi API adapter (OpenAI-compatible)' },
  ];
});
