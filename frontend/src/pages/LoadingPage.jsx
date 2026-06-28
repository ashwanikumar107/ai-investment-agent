import { useState, useEffect } from 'react';

const STEPS = [
  { id: 1, label: 'Resolving stock ticker...', icon: '🔍', duration: 2500 },
  { id: 2, label: 'Fetching company profile...', icon: '🏢', duration: 3000 },
  { id: 3, label: 'Loading financial data...', icon: '📊', duration: 3000 },
  { id: 4, label: 'Reading recent news...', icon: '📰', duration: 3000 },
  { id: 5, label: 'AI is analyzing everything...', icon: '🤖', duration: 0 },
];

export default function LoadingPage({ query }) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    let timeout;
    function advance(idx) {
      if (idx >= STEPS.length - 1) return;
      timeout = setTimeout(() => {
        setActiveStep(idx + 1);
        advance(idx + 1);
      }, STEPS[idx].duration);
    }
    advance(0);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      {/* Nav */}
      <div className="absolute top-0 left-0 right-0 flex items-center gap-2 px-6 py-4 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">IQ</div>
        <span className="font-semibold text-slate-100">InvestIQ</span>
      </div>

      <div className="max-w-md w-full space-y-10 animate-fade-in">
        {/* Spinner ring */}
        <div className="flex justify-center">
          <div className="relative w-20 h-20">
            <div className="w-20 h-20 rounded-full border-4 border-slate-800"></div>
            <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-2xl">
              {STEPS[activeStep]?.icon}
            </div>
          </div>
        </div>

        {/* Query label */}
        <div className="text-center space-y-2">
          <p className="text-slate-500 text-sm font-medium">Analyzing</p>
          <p className="text-xl font-bold text-slate-100 font-mono">{query}</p>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {STEPS.map((step, idx) => {
            const isDone = idx < activeStep;
            const isActive = idx === activeStep;
            const isPending = idx > activeStep;

            return (
              <div key={step.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${
                isActive ? 'bg-indigo-950 border border-indigo-800' :
                isDone ? 'opacity-50' : 'opacity-25'
              }`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  isDone ? 'bg-emerald-600 text-white' :
                  isActive ? 'bg-indigo-600 text-white animate-pulse' :
                  'bg-slate-800 text-slate-600'
                }`}>
                  {isDone ? '✓' : step.id}
                </div>
                <span className={`text-sm font-medium ${
                  isActive ? 'text-indigo-300' :
                  isDone ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  {step.label}
                </span>
                {isActive && (
                  <div className="ml-auto flex gap-1">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-1 h-1 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }}></div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-600">This usually takes 15–30 seconds</p>
      </div>
    </div>
  );
}
