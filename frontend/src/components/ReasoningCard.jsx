const REC_ICONS = { INVEST: '📈', PASS: '⛔' };
const REC_COLORS = {
  INVEST: 'from-emerald-950 to-slate-900 border-emerald-800',
  PASS: 'from-red-950 to-slate-900 border-red-900',
};

export default function ReasoningCard({ report }) {
  const rec = report.recommendation?.toUpperCase() || 'PASS';
  const colors = REC_COLORS[rec] || REC_COLORS.PASS;

  return (
    <div className={`card bg-gradient-to-br ${colors} border space-y-4`}>
      <div className="flex items-center gap-3">
        <span className="text-2xl">{REC_ICONS[rec] || '🤖'}</span>
        <div>
          <p className="metric-label">Why AI Recommends</p>
          <p className="text-lg font-bold text-slate-100">{rec}</p>
        </div>
      </div>

      <blockquote className="border-l-2 border-indigo-500 pl-4 text-slate-300 text-sm leading-relaxed">
        {report.reasoning || 'No reasoning available.'}
      </blockquote>

      <div className="flex flex-wrap gap-2 pt-2">
        <span className="badge bg-slate-900/80 border border-slate-700 text-slate-400 text-xs">
          🤖 Gemini 2.5 Flash
        </span>
        <span className="badge bg-slate-900/80 border border-slate-700 text-slate-400 text-xs">
          📡 Finnhub Real-time Data
        </span>
        <span className="badge bg-slate-900/80 border border-slate-700 text-slate-400 text-xs">
          ⚠️ Not financial advice
        </span>
      </div>
    </div>
  );
}
