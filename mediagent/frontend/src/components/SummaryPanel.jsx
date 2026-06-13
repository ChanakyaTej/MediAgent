import {
  ClipboardList,
  MessageCircle,
  CheckCircle2,
  FileSearch,
} from 'lucide-react';

export default function SummaryPanel({ summary, viewMode }) {
  const isEmpty =
    !summary ||
    (!summary.summary &&
      !summary.explanation &&
      (!summary.next_steps || summary.next_steps.length === 0));

  // Empty / placeholder state
  if (isEmpty) {
    return (
      <div className="bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden animate-fade-in">
        <div className="h-1 bg-gradient-to-r from-slate-600 to-slate-500" />
        <div className="p-8 sm:p-10 flex flex-col items-center justify-center text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-700/50 text-slate-500 mb-4">
            <FileSearch className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-400 mb-1">
            No Analysis Available
          </h3>
          <p className="text-sm text-slate-500 max-w-xs">
            Analysis results will appear here once the report has been processed.
          </p>
        </div>
      </div>
    );
  }

  // Parse summary text into paragraphs
  const paragraphs = summary.summary
    ? summary.summary
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden shadow-lg shadow-black/10 animate-fade-in flex flex-col h-full">
      {/* Top gradient bar */}
      <div className="h-1 bg-gradient-to-r from-teal-500 to-cyan-500" />

      <div className="p-5 sm:p-6 flex-1 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400">
            <ClipboardList className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            Report Summary
          </h2>
        </div>

        {/* Plain English Explanation (Always visible, very important for concise) */}
        {summary.explanation && (
          <div className="bg-teal-500/5 border border-teal-500/15 rounded-xl p-4 sm:p-5 border-l-4 border-l-teal-500">
            <div className="flex items-center gap-2 mb-2.5">
              <MessageCircle className="w-4 h-4 text-teal-400" />
              <h3 className="text-sm font-semibold text-teal-300">
                Patient-Friendly Explanation
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {summary.explanation}
            </p>
          </div>
        )}

        {/* Detailed Summary Text (Only in detailed view) */}
        {viewMode === 'detailed' && paragraphs.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-semibold text-white mb-2">Technical Summary</h3>
            {paragraphs.map((para, idx) => (
              <p key={idx} className="text-sm leading-relaxed text-slate-400">
                {para}
              </p>
            ))}
          </div>
        )}

        {/* Next Steps */}
        {summary.next_steps && summary.next_steps.length > 0 && (
          <div className="pt-2">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <span className="w-5 h-5 flex items-center justify-center rounded-full bg-teal-500/20 text-teal-400 text-xs font-bold">
                {summary.next_steps.length}
              </span>
              Suggested Next Steps
            </h3>
            <ol className="space-y-2">
              {summary.next_steps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3 bg-slate-800/30 border border-white/5 rounded-xl transition-colors duration-200 hover:bg-slate-800/50"
                >
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-teal-500/10 shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                  </div>
                  <span className="text-sm text-slate-300 leading-relaxed">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
