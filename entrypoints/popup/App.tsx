import { useState, useEffect } from 'react';
import './App.css';

interface Quote {
  id: string;
  author?: string;
  text: string;
}

interface Settings {
  quotes: Quote[];
  interval: number; // minutes
  customInterval: number;
  enabled: boolean;
}

const INTERVAL_OPTIONS = [
  { label: '15 minutes', value: 15 },
  { label: '30 minutes', value: 30 },
  { label: '1 hour', value: 60 },
  { label: '2 hours', value: 120, best: "Recommended" },
  { label: '4 hours', value: 240 },
  { label: 'Daily', value: 1440 },
  { label: 'Custom', value: -1 },
];

const DEFAULT_SETTINGS: Settings = {
  quotes: [],
  interval: 60,
  customInterval: 30,
  enabled: false,
};

function App() {
  const [quoteText, setQuoteText] = useState('');
  const [authorText, setAuthorText] = useState('');
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  // Load settings on mount
  useEffect(() => {
    browser.storage.local.get('settings').then((result: { settings?: Settings }) => {
      if (result.settings) {
        setSettings(result.settings);
      }
      setLoading(false);
    });
  }, []);

  // Save settings whenever they change
  const saveSettings = async (newSettings: Settings) => {
    setSettings(newSettings);
    await browser.storage.local.set({ settings: newSettings });
  };

  const addQuote = async () => {
    if (!quoteText.trim()) return;
    const newQuote: Quote = {
      id: Date.now().toString(),
      text: quoteText.trim(),
      author: authorText.trim() || undefined,
    };
    const newSettings = {
      ...settings,
      quotes: [...settings.quotes, newQuote],
    };
    await saveSettings(newSettings);
    setQuoteText('');
    setAuthorText('');
  };

  const deleteQuote = async (id: string) => {
    const newSettings = {
      ...settings,
      quotes: settings.quotes.filter((q) => q.id !== id),
    };
    await saveSettings(newSettings);
  };

  const toggleEnabled = async () => {
    const newSettings = { ...settings, enabled: !settings.enabled };
    await saveSettings(newSettings);
  };

  const updateInterval = async (value: number) => {
    const newSettings = { ...settings, interval: value };
    await saveSettings(newSettings);
  };

  const updateCustomInterval = async (value: number) => {
    const newSettings = { ...settings, customInterval: value };
    await saveSettings(newSettings);
  };

  const getEffectiveInterval = () => {
    return settings.interval === -1 ? settings.customInterval : settings.interval;
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <h1>Quote Reminders</h1>

      {/* Enable/Disable Toggle */}
      <div className="toggle-section">
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={toggleEnabled}
          />
          <span className="slider"></span>
        </label>
        <span className="toggle-label">
          {settings.enabled ? 'Reminders On' : 'Reminders Off'}
        </span>
      </div>

      {/* Interval Selection */}
      <div className="interval-section">
        <label>Notification Interval:</label>
        <select
          value={settings.interval}
          onChange={(e) => updateInterval(Number(e.target.value))}
        >
          {INTERVAL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label} {opt.best ? `(${opt.best})` : ''}
            </option>
          ))}
        </select>
        {settings.interval === -1 && (
          <div className="custom-interval">
            <input
              type="number"
              min="1"
              value={settings.customInterval}
              onChange={(e) => updateCustomInterval(Number(e.target.value))}
            />
            <span>minutes</span>
          </div>
        )}
        {settings.enabled && (
          <p className="interval-info">
            Next quote in ~{getEffectiveInterval()} min
          </p>
        )}
      </div>

      {/* Add Quote */}
      <div className="add-quote-section">
        <textarea
          value={quoteText}
          onChange={(e) => setQuoteText(e.target.value)}
          placeholder="Enter your inspirational quote..."
          rows={3}
        />
        <input
          type="text"
          value={authorText}
          onChange={(e) => setAuthorText(e.target.value)}
          placeholder="Author (optional)"
          className="author-input"
        />
        <button onClick={addQuote} disabled={!quoteText.trim()}>
          Add Quote
        </button>
      </div>

      {/* Quote List */}
      <div className="quotes-section">
        <h2>Your Quotes ({settings.quotes.length})</h2>
        {settings.quotes.length === 0 ? (
          <p className="no-quotes">No quotes yet. Add some above!</p>
        ) : (
          <ul className="quote-list">
            {settings.quotes.map((quote) => (
              <li key={quote.id} className="quote-item">
                <div className="quote-content">
                  <span className="quote-text">"{quote.text}"</span>
                  {quote.author && <span className="quote-author">— {quote.author}</span>}
                </div>
                <button
                  className="delete-btn"
                  onClick={() => deleteQuote(quote.id)}
                  title="Delete quote"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
