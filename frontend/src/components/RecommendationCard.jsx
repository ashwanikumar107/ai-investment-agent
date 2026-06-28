const CONFIG = {
  INVEST: {
    bg: 'bg-emerald-950',
    border: 'border-emerald-800',
    text: 'text-emerald-400',
    badge: 'bg-emerald-600 text-white',
    icon: '📈',
    glow: 'shadow-emerald-900',
  },
  WATCHLIST: {
    bg: 'bg-amber-950',
    border: 'border-amber-800',
    text: 'text-amber-400',
    badge: 'bg-amber-600 text-white',
    icon: '👁',
    glow: 'shadow-amber-900',
  },
  PASS: {
    bg: 'bg-red-950',
    border: 'border-red-900',
    text: 'text-red-400',
    badge: 'bg-red-700 text-white',
    icon: '⛔',
    glow: 'shadow-red-950',
  },
};

const RISK_COLORS = {
  Low: 'text-emerald-400 bg-emerald-950 border-emerald-800',
  Moderate: 'text-amber-400 bg-amber-950 border-amber-800',
  High: 'text-red-400 bg-red-950 border-red-800',
};

export default function RecommendationCard({ report }) {
  const rec = report.recommendation?.toUpperCase() || 'PASS';
  const cfg = CONFIG[rec] || CONFIG.PASS;

  return (
    <div className={`card ${cfg.bg} ${cfg.border} h-full`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="metric-label mb-2">AI Recommendation</p>
          <div className="flex items-center gap-3">
            <span className="text-4xl">{cfg.icon}</span>
            <span className={`text-4xl font-extrabold tracking-tight ${cfg.text}`}>{rec}</span>
          </div>
        </div>
        <div className={`badge border ${RISK_COLORS[report.riskLevel] || 'text-slate-400 bg-slate-900 border-slate-700'}`}>
          {report.riskLevel || 'Unknown'} Risk
        </div>
      </div>

      {/* Scores row */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-slate-900/50 rounded-xl p-4">
          <p className="metric-label mb-1">Investment Score</p>
          <ScoreBar value={report.investmentScore} color={cfg.text} />
          <p className={`text-2xl font-bold font-mono mt-1 ${cfg.text}`}>{report.investmentScore}/100</p>
        </div>
        <div className="bg-slate-900/50 rounded-xl p-4">
          <p className="metric-label mb-1">Confidence</p>
          <ScoreBar value={report.confidenceScore} color="text-violet-400" />
          <p className="text-2xl font-bold font-mono mt-1 text-violet-400">{report.confidenceScore}/100</p>
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ value, color }) {
  const pct = Math.min(100, Math.max(0, value || 0));
  const colorMap = {
    'text-emerald-400': 'bg-emerald-500',
    'text-amber-400': 'bg-amber-500',
    'text-red-400': 'bg-red-500',
    'text-violet-400': 'bg-violet-500',
  };
  const barColor = colorMap[color] || 'bg-indigo-500';

  return (
    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-1000 ${barColor}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
