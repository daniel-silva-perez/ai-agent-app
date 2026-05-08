const { useState, useEffect, useRef } = React;

// Type declarations for window.electronAPI
declare global {
  interface Window {
    electronAPI: {
      selectFolder: () => Promise<string | null>;
      initAdapter: (config: { adapter: string; apiKey: string; model?: string }) => Promise<{
        success: boolean;
        displayName?: string;
        error?: string;
      }>;
      sendMessage: (msg: { content: string }) => Promise<{
        success: boolean;
        content?: string;
        usage?: { prompt: number; completion: number; total: number };
        error?: string;
      }>;
      clearHistory: () => Promise<{ success: boolean }>;
      listAdapters: () => Promise<{ name: string; displayName: string; description: string }[]>;
    };
  }
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

function App() {
  const [adapters, setAdapters] = useState<{ name: string; displayName: string; description: string }[]>([]);
  const [selectedAdapter, setSelectedAdapter] = useState('openai');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [adapterName, setAdapterName] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load adapters on mount
  useEffect(() => {
    window.electronAPI.listAdapters().then(setAdapters);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleConnect = async () => {
    if (!apiKey.trim()) {
      setError('Please enter an API key');
      return;
    }
    setError('');
    const result = await window.electronAPI.initAdapter({
      adapter: selectedAdapter,
      apiKey: apiKey.trim(),
      model: model.trim() || undefined,
    });
    if (result.success) {
      setIsConnected(true);
      setAdapterName(result.displayName || selectedAdapter);
      setMessages([
        {
          role: 'system',
          content: `Connected to ${result.displayName || selectedAdapter}. Start chatting!`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } else {
      setError(result.error || 'Failed to connect');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError('');

    const result = await window.electronAPI.sendMessage({ content: userMessage.content });

    setIsLoading(false);

    if (result.success && result.content) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: result.content!,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } else {
      setError(result.error || 'Failed to get response');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = async () => {
    await window.electronAPI.clearHistory();
    setMessages([]);
    setError('');
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setAdapterName('');
    setMessages([]);
    setError('');
  };

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <div className="header-title">🤖 AI Agent Desktop</div>
        <div className="header-status">
          <span className={`status-dot ${isConnected ? 'connected' : ''}`}></span>
          {isConnected ? `Connected: ${adapterName}` : 'Not Connected'}
        </div>
      </div>

      {/* Configuration Panel */}
      {!isConnected ? (
        <div className="config-panel">
          <div className="form-group">
            <label>Adapter</label>
            <select value={selectedAdapter} onChange={(e) => setSelectedAdapter(e.target.value)}>
              {adapters.map((a) => (
                <option key={a.name} value={a.name}>
                  {a.displayName}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
            />
          </div>
          <div className="form-group">
            <label>Model (optional)</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Default model"
            />
          </div>
          <button className="btn" onClick={handleConnect}>
            Connect
          </button>
        </div>
      ) : (
        <div className="config-panel" style={{ justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={handleClear}>
            Clear Chat
          </button>
          <button className="btn btn-secondary" onClick={handleDisconnect}>
            Disconnect
          </button>
        </div>
      )}

      {/* Error */}
      {error && <div className="error-message">{error}</div>}

      {/* Chat */}
      <div className="chat-container">
        <div className="messages">
          {messages.length === 0 && !isConnected && (
            <div className="welcome-message">
              <h2>Welcome to AI Agent Desktop</h2>
              <p>Configure your adapter and API key above to get started.</p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === 'user' ? '👤' : msg.role === 'assistant' ? '🤖' : 'ℹ️'}
              </div>
              <div>
                <div className="message-content">{msg.content}</div>
                {msg.timestamp && <div className="message-meta">{msg.timestamp}</div>}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="message assistant">
              <div className="message-avatar">🤖</div>
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        {isConnected && (
          <div className="input-area">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (Shift+Enter for new line)"
              rows={1}
            />
            <button className="btn" onClick={handleSend} disabled={isLoading || !input.trim()}>
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
