function formatDate(ts) {
  if (!ts) return '';
  try {
    return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export default function NewsSection({ news }) {
  if (!news || news.length === 0) return null;

  return (
    <div className="card space-y-4">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest">Recent News</h2>
      <div className="space-y-3">
        {news.map((item, i) => (
          <a
            key={i}
            href={item.url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-slate-800/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl p-3 transition-all group"
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="text-sm font-medium text-slate-200 group-hover:text-indigo-300 transition-colors leading-snug line-clamp-2">
                {item.title}
              </p>
              <span className="text-indigo-500 text-lg flex-shrink-0 group-hover:translate-x-0.5 transition-transform">↗</span>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{item.summary}</p>
            <div className="flex items-center gap-2 mt-2">
              {item.source && (
                <span className="badge bg-slate-900 text-slate-500 text-xs py-0.5">{item.source}</span>
              )}
              {item.datetime && (
                <span className="text-xs text-slate-600">{formatDate(item.datetime)}</span>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
