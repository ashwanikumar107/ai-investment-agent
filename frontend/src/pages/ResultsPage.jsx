import RecommendationCard from '../components/RecommendationCard.jsx';
import CompanyHeader from '../components/CompanyHeader.jsx';
import FinancialSummary from '../components/FinancialSummary.jsx';
import SwotAnalysis from '../components/SwotAnalysis.jsx';
import NewsSection from '../components/NewsSection.jsx';
import ReasoningCard from '../components/ReasoningCard.jsx';
import ScoreGauge from '../components/ScoreGauge.jsx';

export default function ResultsPage({ report, onReset }) {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">IQ</div>
          <span className="font-semibold text-slate-100">InvestIQ</span>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-sm text-slate-300 transition-all"
        >
          ← New Search
        </button>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
        {/* Company header */}
        <CompanyHeader report={report} />

        {/* Top row: Recommendation + Scores */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RecommendationCard report={report} />
          </div>
          <div>
            <ScoreGauge report={report} />
          </div>
        </div>

        {/* Financial summary */}
        <FinancialSummary summary={report.financialSummary} />

        {/* SWOT + News */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SwotAnalysis swot={report.swot} />
          <NewsSection news={report.news} />
        </div>

        {/* AI Reasoning */}
        <ReasoningCard report={report} />

        {/* Footer */}
        <div className="text-center text-xs text-slate-600 pb-8">
        </div>
      </main>
    </div>
  );
}
