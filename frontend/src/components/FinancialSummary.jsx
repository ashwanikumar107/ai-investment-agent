const METRICS = [
  { key: 'peRatio', label: 'P/E Ratio', icon: '📐' },
  { key: 'eps', label: 'EPS (TTM)', icon: '💵' },
  { key: 'revenue', label: 'Revenue', icon: '📈' },
  { key: 'grossMargin', label: 'Gross Margin', icon: '🎯' },
  { key: 'weekHigh52', label: '52W High', icon: '⬆️' },
  { key: 'weekLow52', label: '52W Low', icon: '⬇️' },
  { key: 'beta', label: 'Beta', icon: '〰️' },
  { key: 'dividendYield', label: 'Dividend Yield', icon: '💰' },
];

export default function FinancialSummary({ summary }) {
  if (!summary) return null;

  return (
    <div className="card">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-4">Financial Metrics</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {METRICS.map(m => (
          <div key={m.key} className="bg-slate-800/50 rounded-xl p-4 space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-base">{m.icon}</span>
              <span className="metric-label">{m.label}</span>
            </div>
            <p className="metric-value text-base">
              {summary[m.key] && summary[m.key] !== 'N/A' ? summary[m.key] : <span className="text-slate-600 text-sm">N/A</span>}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
