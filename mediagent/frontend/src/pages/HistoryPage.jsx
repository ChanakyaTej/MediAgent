import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { History, Search, FolderOpen, Upload, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getReports, deleteReport } from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import ReportCard from '../components/ReportCard';

const PAGE_SIZE = 12;

export default function HistoryPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchReports = useCallback(async (offset = 0, append = false) => {
    try {
      const data = await getReports({ skip: offset, limit: PAGE_SIZE });
      // Handle both array and paginated response shapes
      const items = Array.isArray(data) ? data : data.reports || data.items || [];
      const total = Array.isArray(data)
        ? items.length
        : data.total || data.total_count || items.length;

      if (append) {
        setReports((prev) => [...prev, ...items]);
      } else {
        setReports(items);
      }
      setTotalCount(total);
      setHasMore(offset + items.length < total);
    } catch (err) {
      toast.error('Failed to load reports');
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchReports(0);
  }, [fetchReports]);

  const handleLoadMore = () => {
    const newSkip = skip + PAGE_SIZE;
    setSkip(newSkip);
    setLoadingMore(true);
    fetchReports(newSkip, true);
  };

  const handleDelete = async (reportId) => {
    try {
      await deleteReport(reportId);
      toast.success('Report deleted successfully');
      // Reset and refetch
      setSkip(0);
      setLoading(true);
      fetchReports(0);
    } catch (err) {
      toast.error('Failed to delete report');
      console.error(err);
    }
  };

  // Client-side filtering
  const filteredReports = searchQuery.trim()
    ? reports.filter((r) =>
        (r.filename || r.name || '')
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      )
    : reports;

  // ---- Loading State ----
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingSpinner message="Loading reports..." />
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto py-12 px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow-md shadow-teal-500/20">
              <History className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Report History
              </h1>
              {totalCount > 0 && (
                <p className="text-sm text-slate-400 mt-0.5">
                  <span className="font-semibold text-slate-600">
                    {totalCount}
                  </span>{' '}
                  {totalCount === 1 ? 'report' : 'reports'} total
                </p>
              )}
            </div>
          </div>

          <Link
            to="/upload"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 px-5 py-2.5 rounded-xl font-medium text-white shadow-md shadow-teal-500/20 transition-all duration-300 hover:-translate-y-0.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            New Upload
          </Link>
        </div>

        {/* Search Bar */}
        {reports.length > 0 && (
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white rounded-xl border border-slate-200 pl-12 pr-4 py-3.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 transition-all duration-300 shadow-sm"
            />
          </div>
        )}

        {/* Empty State */}
        {reports.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-6">
              <FolderOpen className="w-10 h-10 text-slate-300" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              No reports yet
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto">
              Upload your first medical report to get started with AI-powered
              analysis.
            </p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 px-8 py-4 rounded-xl font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Upload className="w-5 h-5" />
              Upload Your First Report
            </Link>
          </div>
        )}

        {/* No Search Results */}
        {reports.length > 0 && filteredReports.length === 0 && searchQuery && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              No reports matching your search
            </h2>
            <p className="text-slate-500">
              Try a different search term or{' '}
              <button
                onClick={() => setSearchQuery('')}
                className="text-teal-600 hover:text-teal-500 font-medium"
              >
                clear the search
              </button>
            </p>
          </div>
        )}

        {/* Report Cards Grid */}
        {filteredReports.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReports.map((report) => (
                <ReportCard
                  key={report.id || report._id}
                  report={report}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {/* Load More */}
            {hasMore && !searchQuery && (
              <div className="text-center mt-10">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-xl font-medium hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingMore ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-300 border-t-teal-500 rounded-full animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More Reports'
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
