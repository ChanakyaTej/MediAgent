import { AlertTriangle, CheckCircle, Activity, ChevronRight } from 'lucide-react';

const severityConfig = {
  low: {
    badge: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    accent: 'border-l-yellow-400',
    label: 'Low',
  },
  medium: {
    badge: 'bg-orange-100 text-orange-800 border border-orange-200',
    accent: 'border-l-orange-400',
    label: 'Medium',
  },
  high: {
    badge: 'bg-red-100 text-red-800 border border-red-200',
    accent: 'border-l-red-400',
    label: 'High',
  },
};

export default function AbnormalValuesPanel({ abnormalValues, viewMode }) {
  const isEmpty = !abnormalValues || abnormalValues.length === 0;

  // All values normal — success state
  if (isEmpty) {
    return (
      <div className="bg-green-500/5 border border-green-500/20 rounded-xl overflow-hidden animate-fade-in h-full">
        <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-400" />
        <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center h-full">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-green-500/10 text-green-400 mb-4">
            <CheckCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-semibold text-green-300 mb-1">
            All Values Normal
          </h3>
          <p className="text-sm text-green-400/70 max-w-xs">
            All values appear within normal ranges. No abnormalities were detected in this report.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden shadow-lg shadow-black/10 animate-fade-in flex flex-col h-full">
      {/* Top gradient bar */}
      <div className="h-1 bg-gradient-to-r from-amber-500 to-red-500" />

      <div className="p-5 sm:p-6 flex-1 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Abnormal Values Detected
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-full">
            <Activity className="w-3 h-3" />
            {abnormalValues.length} {abnormalValues.length === 1 ? 'value' : 'values'}
          </span>
        </div>

        {/* Concise View */}
        {viewMode === 'concise' && (
          <div className="space-y-2">
            {abnormalValues.map((item, idx) => {
              const severity = severityConfig[item.severity?.toLowerCase()] || severityConfig.medium;
              return (
                <div key={idx} className={`flex items-center justify-between bg-slate-800/40 border border-white/5 rounded-lg p-3 border-l-4 ${severity.accent}`}>
                  <span className="text-sm font-medium text-white">{item.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-white tabular-nums">{item.value} {item.unit}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${severity.badge}`}>
                      {severity.label}
                    </span>
                  </div>
                </div>
              )
            })}
            <p className="text-xs text-slate-400 text-center mt-4">
              Toggle "Detailed Analysis" to see interpretations and normal ranges.
            </p>
          </div>
        )}

        {/* Detailed View grid */}
        {viewMode === 'detailed' && (
          <div className="grid grid-cols-1 gap-4">
            {abnormalValues.map((item, idx) => {
              const severity =
                severityConfig[item.severity?.toLowerCase()] || severityConfig.medium;

              return (
                <div
                  key={idx}
                  className={`bg-slate-800/40 border border-white/5 rounded-xl p-4 hover:shadow-md hover:bg-slate-800/60 transition-all duration-300 border-l-4 ${severity.accent}`}
                >
                  {/* Name + Severity */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h4 className="text-sm font-semibold text-white leading-tight">
                      {item.name}
                    </h4>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full shrink-0 ${severity.badge}`}
                    >
                      {severity.label}
                    </span>
                  </div>

                  {/* Value display */}
                  <div className="mb-2 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-white tabular-nums tracking-tight">
                      {item.value}
                    </span>
                    {item.unit && (
                      <span className="text-sm text-slate-400 font-medium">
                        {item.unit}
                      </span>
                    )}
                  </div>

                  {/* Normal range */}
                  {item.normal_range && (
                    <p className="text-xs text-slate-500 mb-2">
                      Normal:{' '}
                      <span className="text-slate-400 font-medium">
                        {item.normal_range}
                      </span>
                    </p>
                  )}

                  {/* Interpretation */}
                  {item.interpretation && (
                    <p className="text-xs text-slate-300 leading-relaxed mt-3 pt-3 border-t border-white/10">
                      {item.interpretation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
