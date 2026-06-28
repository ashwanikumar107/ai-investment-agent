import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';

export default function ScoreGauge({ report }) {
  const score = report.investmentScore || 0;
  const color = score >= 70 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';

  const data = [{ value: score, fill: color }];

  return (
    <div className="card h-full flex flex-col items-center justify-center text-center space-y-2">
      <p className="metric-label">Investment Score</p>
      <div className="w-40 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="50%"
            innerRadius="70%" outerRadius="100%"
            barSize={12}
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar
              dataKey="value"
              cornerRadius={6}
              background={{ fill: '#1e293b' }}
              angleAxisId={0}
            />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-0.5 -mt-4">
        <p className="text-4xl font-bold font-mono" style={{ color }}>{score}</p>
        <p className="text-xs text-slate-500">out of 100</p>
      </div>
      <div className="w-full pt-4 border-t border-slate-800 grid grid-cols-3 gap-1 text-center">
        {[{ label: 'Low', range: '0–49', c: '#ef4444' }, { label: 'Mid', range: '50–69', c: '#f59e0b' }, { label: 'High', range: '70–100', c: '#10b981' }].map(r => (
          <div key={r.label}>
            <div className="w-2 h-2 rounded-full mx-auto mb-0.5" style={{ background: r.c }}></div>
            <p className="text-xs text-slate-600">{r.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
