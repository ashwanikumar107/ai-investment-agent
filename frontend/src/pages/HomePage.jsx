import { useState } from 'react';

const EXAMPLES = [
  { name: 'Apple', ticker: 'AAPL', icon: '🍎' },
  { name: 'Tesla', ticker: 'TSLA', icon: '⚡' },
  { name: 'NVIDIA', ticker: 'NVDA', icon: '🟢' },
  { name: 'Microsoft', ticker: 'MSFT', icon: '🪟' },
  { name: 'Amazon', ticker: 'AMZN', icon: '📦' },
  { name: 'Meta', ticker: 'META', icon: '🌐' },
];

export default function HomePage({ onSearch }) {
  const [input, setInput] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (input.trim()) onSearch(input.trim());
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">IQ</div>
          <span className="font-semibold text-slate-100">InvestIQ</span>
        </div>
        <span className="text-xs text-slate-500 font-mono">AI-Powered Research</span>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="max-w-2xl w-full text-center space-y-8 animate-fade-in">

          {/* Badge */}
          {/* Headline */}
          <div className="space-y-3">
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-slate-100 leading-tight">
              AI Investment
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                Research Agent
              </span>
            </h1>
            <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
              Enter any company name or stock ticker. Our AI agent gathers real-time data and delivers
              a structured investment report in seconds.
            </p>
          </div>

          {/* Search */}
          <form onSubmit={handleSubmit} className="relative">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="e.g. Apple, TSLA, NVIDIA, Amazon..."
              className="w-full px-6 py-4 pr-36 bg-slate-900 border border-slate-700 rounded-2xl text-slate-100 placeholder-slate-500 text-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="absolute right-2 top-2 bottom-2 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-sm transition-all"
            >
              Analyze →
            </button>
          </form>

          {/* Example chips */}
          <div className="space-y-3">
            <p className="text-slate-600 text-sm font-medium">Try these companies</p>
            <div className="flex flex-wrap justify-center gap-2">
              {EXAMPLES.map(ex => (
                <button
                  key={ex.ticker}
                  onClick={() => onSearch(ex.ticker)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-xl text-sm text-slate-300 transition-all"
                >
                  <span>{ex.icon}</span>
                  <span>{ex.name}</span>
                  <span className="text-slate-500 font-mono text-xs">{ex.ticker}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Feature strip */}
      <div className="border-t border-slate-800 px-6 py-6">
        <div className="max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          {[
            { icon: '📡', label: 'Real-time data', sub: 'Finnhub API' },
            { icon: '🤖', label: 'AI Analysis', sub: 'Gemini 2.5 Flash' },
            { icon: '📊', label: 'SWOT Report', sub: 'Auto-generated' },
            { icon: '🎯', label: 'Clear Verdict', sub: 'INVEST / PASS' },
          ].map(f => (
            <div key={f.label} className="space-y-1">
              <div className="text-xl">{f.icon}</div>
              <div className="text-xs font-semibold text-slate-300">{f.label}</div>
              <div className="text-xs text-slate-600">{f.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
