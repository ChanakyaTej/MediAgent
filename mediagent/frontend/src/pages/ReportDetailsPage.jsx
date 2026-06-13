import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Loader2,
  XCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Home,
  ChevronRight,
  RefreshCw,
  List,
  BarChart2,
  MessageSquare,
} from 'lucide-react';
import { getReport } from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import SummaryPanel from '../components/SummaryPanel';
import AbnormalValuesPanel from '../components/AbnormalValuesPanel';
import ChatPanel from '../components/ChatPanel';

function StatusBadge({ status }) {
  const styles = {
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    processing: 'bg-blue-50 text-blue-700 border-blue-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
  };

  const labels = {
    completed: 'Completed',
    processing: 'Processing',
    pending: 'Pending',
    failed: 'Failed',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
        styles[status] || styles.pending
      }`}
    >
      {status === 'processing' && (
        <Loader2 className="w-3 h-3 animate-spin" />
      )}
      {status === 'pending' && <Clock className="w-3 h-3" />}
      {labels[status] || status}
    </span>
  );
}

export default function ReportDetailsPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRawText, setShowRawText] = useState(false);
  
  // New States
  const [viewMode, setViewMode] = useState('concise'); // 'concise' | 'detailed'
  const [activeTab, setActiveTab] = useState('analysis'); // 'analysis' | 'chat'
  
  const intervalRef = useRef(null);

  const fetchReport = useCallback(async () => {
    try {
      const data = await getReport(id);
      setReport(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to load report');
      return null;
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Initial fetch
  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  // Polling for pending/processing
  useEffect(() => {
    const status = report?.status;
    if (status === 'pending' || status === 'processing') {
      intervalRef.current = setInterval(async () => {
        const data = await fetchReport();
        if (data && (data.status === 'completed' || data.status === 'failed')) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }, 3000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [report?.status, fetchReport]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Unknown date';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ---- Loading State ----
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingSpinner message="Loading report..." />
      </div>
    );
  }

  // ---- Error State ----
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-5">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Error Loading Report
          </h2>
          <p className="text-slate-500 mb-6">{error}</p>
          <Link
            to="/history"
            className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Link>
        </div>
      </div>
    );
  }

  const status = report?.status;
  const analysis = report?.ai_summary || {}; // Ensure we grab ai_summary
  const summary = analysis.summary || analysis || null;
  const abnormalValues = analysis.abnormal_values || [];
  const rawText = report?.extracted_text || '';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm text-slate-400 mb-4">
            <Link
              to="/"
              className="hover:text-teal-600 transition-colors flex items-center gap-1"
            >
              <Home className="w-3.5 h-3.5" />
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/history" className="hover:text-teal-600 transition-colors">
              History
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-700 font-medium truncate max-w-[200px]">
              {report?.filename || 'Report'}
            </span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <FileText className="w-6 h-6 text-teal-600" />
                <h1 className="text-2xl font-bold text-slate-900 truncate">
                  {report?.original_filename || report?.filename || 'Report'}
                </h1>
              </div>
              <div className="flex items-center gap-4 ml-9 text-sm text-slate-400">
                <span>
                  Uploaded {formatDate(report?.upload_date)}
                </span>
                <StatusBadge status={status} />
              </div>
            </div>

            <Link
              to="/history"
              className="inline-flex items-center gap-2 text-slate-600 hover:text-teal-600 font-medium transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to History
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Pending Status */}
        {status === 'pending' && (
          <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-10 text-center max-w-lg mx-auto animate-pulse">
            <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-5">
              <Clock className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Queued for Processing
            </h2>
            <p className="text-slate-500">
              Your report is queued for processing. This should begin shortly...
            </p>
            <div className="mt-6 flex justify-center">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-bounce [animation-delay:0ms]" />
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-bounce [animation-delay:150ms]" />
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}

        {/* Processing Status */}
        {status === 'processing' && (
          <div className="bg-white rounded-2xl shadow-sm border-2 border-blue-100 p-10 text-center max-w-lg mx-auto animate-pulse">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-5">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Analyzing Your Report
            </h2>
            <p className="text-slate-500">
              Our AI is processing and analyzing your report. This may take a
              few moments...
            </p>
            <div className="mt-6">
              <div className="w-48 h-1.5 bg-slate-100 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full animate-[shimmer_1.5s_ease-in-out_infinite] w-1/2" />
              </div>
            </div>
          </div>
        )}

        {/* Completed Status */}
        {status === 'completed' && (
          <div className="space-y-6">
            {/* View Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex p-1 bg-slate-100 rounded-xl">
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'analysis' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <BarChart2 className="w-4 h-4" />
                  Analysis
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'chat' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  Ask AI
                </button>
              </div>

              {activeTab === 'analysis' && (
                <div className="flex p-1 bg-slate-100 rounded-xl">
                  <button
                    onClick={() => setViewMode('concise')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      viewMode === 'concise' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <List className="w-4 h-4" />
                    Concise Summary
                  </button>
                  <button
                    onClick={() => setViewMode('detailed')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      viewMode === 'detailed' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <BarChart2 className="w-4 h-4" />
                    Detailed Analysis
                  </button>
                </div>
              )}
            </div>

            {/* Analysis Views */}
            {activeTab === 'analysis' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <SummaryPanel summary={analysis} viewMode={viewMode} />
                <AbnormalValuesPanel abnormalValues={abnormalValues} viewMode={viewMode} />
              </div>
            )}

            {/* Chat View */}
            {activeTab === 'chat' && (
              <div className="mb-8">
                <ChatPanel reportId={id} />
              </div>
            )}
          </div>
        )}

        {/* Failed Status */}
        {status === 'failed' && (
          <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-10 text-center max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-5">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Analysis Failed
            </h2>
            <p className="text-slate-500 mb-2">
              We were unable to analyze this report.
            </p>
            {(report?.error_message || analysis.error) && (
              <p className="text-sm text-red-500 bg-red-50 rounded-lg p-3 mb-6 font-mono">
                {report.error_message || analysis.error}
              </p>
            )}
            <button
              onClick={() => {
                setLoading(true);
                fetchReport();
              }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-medium hover:from-teal-400 hover:to-cyan-400 transition-all shadow-md shadow-teal-500/20"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        )}

        {/* Raw Extracted Text — always available if text exists */}
        {rawText && (
          <div className="mt-8">
            <button
              onClick={() => setShowRawText(!showRawText)}
              className="flex items-center gap-2 text-slate-600 hover:text-teal-600 font-medium transition-colors mb-3"
            >
              {showRawText ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
              {showRawText ? 'Hide' : 'Show'} Extracted Text
            </button>

            {showRawText && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium text-slate-600">
                    Raw Extracted Text
                  </span>
                </div>
                <pre className="p-4 max-h-96 overflow-y-auto text-sm text-slate-700 whitespace-pre-wrap font-mono leading-relaxed bg-slate-50">
                  {rawText}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
