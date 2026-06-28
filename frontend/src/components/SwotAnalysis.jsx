const QUADRANTS = [
  { key: 'strengths', label: 'Strengths', icon: '💪', color: 'text-emerald-400', bg: 'bg-emerald-950/40 border-emerald-900' },
  { key: 'weaknesses', label: 'Weaknesses', icon: '⚠️', color: 'text-red-400', bg: 'bg-red-950/40 border-red-900' },
  { key: 'opportunities', label: 'Opportunities', icon: '🚀', color: 'text-indigo-400', bg: 'bg-indigo-950/40 border-indigo-900' },
  { key: 'threats', label: 'Threats', icon: '🔴', color: 'text-amber-400', bg: 'bg-amber-950/40 border-amber-900' },
];

export default function SwotAnalysis({ swot }) {
  if (!swot) return null;

  return (
    <div className="card space-y-4">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest">SWOT Analysis</h2>
      <div className="grid grid-cols-2 gap-3">
        {QUADRANTS.map(q => (
          <div key={q.key} className={`rounded-xl border p-3 ${q.bg}`}>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-sm">{q.icon}</span>
              <span className={`text-xs font-semibold uppercase tracking-wider ${q.color}`}>{q.label}</span>
            </div>
            <ul className="space-y-1.5">
              {(swot[q.key] || []).map((item, i) => (
                <li key={i} className="text-xs text-slate-400 leading-relaxed flex gap-1.5">
                  <span className="text-slate-600 flex-shrink-0 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
