import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    // Log error to console for debugging
    console.error('[MediAgent ErrorBoundary]', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
          {/* Ambient glow */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-500/5 rounded-full blur-3xl" />
          </div>

          <div className="relative w-full max-w-lg animate-fade-in">
            {/* Card */}
            <div className="bg-slate-800/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden">
              {/* Top gradient bar */}
              <div className="h-1.5 bg-gradient-to-r from-red-500 via-orange-500 to-amber-500" />

              <div className="p-8 sm:p-10 text-center">
                {/* Icon */}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 mb-6 animate-pulse-slow">
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>

                {/* Heading */}
                <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">
                  Something went wrong
                </h1>
                <p className="text-slate-400 text-sm sm:text-base mb-6 leading-relaxed">
                  An unexpected error occurred in MediAgent. Don't worry — your data is safe.
                  Please try reloading the page.
                </p>

                {/* Error Details */}
                {this.state.error && (
                  <div className="mb-6 text-left">
                    <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">
                      Error Details
                    </p>
                    <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl p-4 overflow-x-auto">
                      <code className="text-red-300 text-xs sm:text-sm font-mono leading-relaxed break-words whitespace-pre-wrap">
                        {this.state.error.toString()}
                      </code>
                    </div>
                  </div>
                )}

                {/* Component Stack */}
                {this.state.errorInfo?.componentStack && (
                  <div className="mb-6 text-left">
                    <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">
                      Component Stack
                    </p>
                    <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl p-4 overflow-x-auto max-h-32 overflow-y-auto scrollbar-thin">
                      <code className="text-slate-400 text-xs font-mono leading-relaxed break-words whitespace-pre-wrap">
                        {this.state.errorInfo.componentStack}
                      </code>
                    </div>
                  </div>
                )}

                {/* Reload Button */}
                <button
                  onClick={this.handleReload}
                  className="group inline-flex items-center gap-2.5 px-6 py-3 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white font-semibold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-teal-400/50 focus:ring-offset-2 focus:ring-offset-slate-800"
                >
                  <RefreshCw className="w-4 h-4 transition-transform duration-500 group-hover:rotate-180" />
                  Try Again
                </button>
              </div>
            </div>

            {/* Bottom subtle text */}
            <p className="text-center text-slate-600 text-xs mt-4">
              If this keeps happening, please contact support.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
