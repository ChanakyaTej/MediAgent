import { useNavigate } from 'react-router-dom';
import { FileText, Image, Trash2, Clock, ArrowRight } from 'lucide-react';

const statusConfig = {
  pending: {
    label: 'Pending',
    classes: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    pulse: false,
  },
  processing: {
    label: 'Processing',
    classes: 'bg-blue-100 text-blue-800 border border-blue-200',
    pulse: true,
  },
  completed: {
    label: 'Completed',
    classes: 'bg-green-100 text-green-800 border border-green-200',
    pulse: false,
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-100 text-red-800 border border-red-200',
    pulse: false,
  },
};

function isImageFile(filename) {
  if (!filename) return false;
  const ext = filename.split('.').pop()?.toLowerCase();
  return ['png', 'jpg', 'jpeg'].includes(ext);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function ReportCard({ report, onDelete }) {
  const navigate = useNavigate();

  if (!report) return null;

  const status = statusConfig[report.status] || statusConfig.pending;
  const IconComponent = isImageFile(report.filename) ? Image : FileText;

  const handleClick = () => {
    navigate(`/report/${report.id}`);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Are you sure you want to delete "${report.filename}"? This action cannot be undone.`
    );
    if (confirmed && onDelete) {
      onDelete(report.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="group relative bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-teal-500/30 rounded-xl p-5 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 animate-fade-in-up"
    >
      {/* Top section */}
      <div className="flex items-start gap-3.5">
        {/* File icon */}
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-teal-500/10 text-teal-400 shrink-0 transition-colors duration-300 group-hover:bg-teal-500/20">
          <IconComponent className="w-5 h-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white truncate group-hover:text-teal-300 transition-colors duration-300">
            {report.filename || 'Untitled Report'}
          </h3>

          <div className="flex items-center gap-1.5 mt-1">
            <Clock className="w-3 h-3 text-slate-500" />
            <span className="text-xs text-slate-400">
              {formatDate(report.upload_date || report.created_at)}
            </span>
          </div>
        </div>

        {/* Delete button */}
        <button
          onClick={handleDelete}
          className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400/30 shrink-0"
          title="Delete report"
          aria-label="Delete report"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom section */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
        {/* Status badge */}
        <span
          className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full ${status.classes} ${
            status.pulse ? 'animate-pulse' : ''
          }`}
        >
          {status.label}
        </span>

        {/* View arrow */}
        <div className="flex items-center gap-1 text-xs text-slate-500 group-hover:text-teal-400 transition-colors duration-300">
          <span className="hidden sm:inline">View</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </div>
      </div>
    </div>
  );
}
