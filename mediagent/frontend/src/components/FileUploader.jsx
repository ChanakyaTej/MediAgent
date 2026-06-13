import { useState, useRef, useCallback } from 'react';
import {
  Upload,
  FileText,
  Image,
  X,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadReport } from '../api/client';

const ACCEPTED_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
];
const ACCEPTED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExtension(name) {
  return name ? '.' + name.split('.').pop().toLowerCase() : '';
}

function isImage(name) {
  const ext = getFileExtension(name);
  return ['.png', '.jpg', '.jpeg'].includes(ext);
}

// Upload states
const STATE = {
  IDLE: 'idle',
  SELECTED: 'selected',
  UPLOADING: 'uploading',
  SUCCESS: 'success',
  ERROR: 'error',
};

export default function FileUploader({ onUploadComplete }) {
  const [state, setState] = useState(STATE.IDLE);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);

  const validateFile = useCallback((f) => {
    // Check type
    const ext = getFileExtension(f.name);
    if (!ACCEPTED_TYPES.includes(f.type) && !ACCEPTED_EXTENSIONS.includes(ext)) {
      toast.error(`Invalid file type. Accepted: PDF, PNG, JPG, JPEG`, {
        icon: '🚫',
        style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)' },
      });
      return false;
    }
    // Check size
    if (f.size > MAX_FILE_SIZE) {
      toast.error(`File too large. Maximum size is 20MB.`, {
        icon: '📦',
        style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)' },
      });
      return false;
    }
    return true;
  }, []);

  const handleFile = useCallback(
    (f) => {
      if (!validateFile(f)) return;
      setFile(f);
      setState(STATE.SELECTED);
      setErrorMessage('');
      setProgress(0);
    },
    [validateFile]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDragOver(false);
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) handleFile(droppedFile);
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e) => {
      const selected = e.target.files?.[0];
      if (selected) handleFile(selected);
      // Reset input so same file can be re-selected
      e.target.value = '';
    },
    [handleFile]
  );

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setState(STATE.IDLE);
    setProgress(0);
    setErrorMessage('');
  }, []);

  const handleUpload = useCallback(async () => {
    if (!file) return;
    setState(STATE.UPLOADING);
    setProgress(0);
    setErrorMessage('');

    try {
      const reportData = await uploadReport(file, (pct) => {
        setProgress(pct);
      });

      setState(STATE.SUCCESS);
      setProgress(100);
      toast.success('Report uploaded successfully!', {
        icon: '🎉',
        style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)' },
      });

      if (onUploadComplete) {
        onUploadComplete(reportData);
      }
    } catch (err) {
      setState(STATE.ERROR);
      const msg = err?.response?.data?.detail || err?.message || 'Upload failed. Please try again.';
      setErrorMessage(msg);
      toast.error(msg, {
        icon: '❌',
        style: { borderRadius: '12px', background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)' },
      });
    }
  }, [file, onUploadComplete]);

  const handleRetry = useCallback(() => {
    setState(STATE.SELECTED);
    setProgress(0);
    setErrorMessage('');
  }, []);

  const handleReset = useCallback(() => {
    setFile(null);
    setState(STATE.IDLE);
    setProgress(0);
    setErrorMessage('');
  }, []);

  const FileIcon = file && isImage(file.name) ? Image : FileText;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={handleInputChange}
        className="hidden"
      />

      {/* IDLE / DROP ZONE */}
      {state === STATE.IDLE && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-10 sm:p-14 text-center transition-all duration-300 ${
            dragOver
              ? 'border-teal-400 bg-teal-400/10 shadow-lg shadow-teal-500/10 scale-[1.01]'
              : 'border-slate-600/50 bg-slate-800/30 hover:border-teal-400/50 hover:bg-slate-800/50'
          }`}
        >
          {/* Background pattern */}
          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
            <div className={`absolute inset-0 opacity-0 transition-opacity duration-300 ${dragOver ? 'opacity-100' : 'group-hover:opacity-50'}`}>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl" />
            </div>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4">
            <div
              className={`flex items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300 ${
                dragOver
                  ? 'bg-teal-500/20 text-teal-300 scale-110'
                  : 'bg-slate-700/50 text-slate-400 group-hover:bg-teal-500/10 group-hover:text-teal-400'
              }`}
            >
              <Upload className="w-8 h-8" />
            </div>

            <div>
              <p className="text-lg font-semibold text-white mb-1">
                {dragOver ? 'Drop your file here' : 'Upload Medical Report'}
              </p>
              <p className="text-sm text-slate-400">
                Drag & drop or{' '}
                <span className="text-teal-400 underline underline-offset-2">browse</span>{' '}
                to select a file
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              {['PDF', 'PNG', 'JPG', 'JPEG'].map((type) => (
                <span
                  key={type}
                  className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-slate-400 bg-slate-700/50 rounded-lg border border-slate-600/30"
                >
                  .{type.toLowerCase()}
                </span>
              ))}
              <span className="text-xs text-slate-500">• Max 20MB</span>
            </div>
          </div>
        </div>
      )}

      {/* FILE SELECTED */}
      {state === STATE.SELECTED && file && (
        <div className="space-y-4 animate-fade-in">
          {/* File info card */}
          <div className="flex items-center gap-4 p-4 bg-slate-800/50 border border-white/10 rounded-xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 shrink-0">
              <FileIcon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{file.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{formatFileSize(file.size)}</p>
            </div>
            <button
              onClick={handleRemoveFile}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
              title="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Upload button */}
          <button
            onClick={handleUpload}
            className="group w-full flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white font-semibold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-teal-400/50 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            <Upload className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            Upload & Analyze Report
          </button>
        </div>
      )}

      {/* UPLOADING */}
      {state === STATE.UPLOADING && (
        <div className="space-y-4 animate-fade-in">
          {/* File info */}
          <div className="flex items-center gap-4 p-4 bg-slate-800/50 border border-white/10 rounded-xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 shrink-0">
              <FileIcon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{file?.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">Uploading…</p>
            </div>
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400 font-medium">Uploading report…</span>
              <span className="text-xs text-teal-400 font-semibold tabular-nums">{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-700/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-500 ease-out relative"
                style={{ width: `${progress}%` }}
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
              </div>
            </div>
          </div>

          {/* Disabled buttons */}
          <button
            disabled
            className="w-full flex items-center justify-center gap-2.5 px-6 py-3.5 bg-slate-700/50 text-slate-500 font-semibold rounded-xl cursor-not-allowed"
          >
            <div className="w-4 h-4 border-2 border-slate-500/30 border-t-slate-400 rounded-full animate-spin" />
            Processing…
          </button>
        </div>
      )}

      {/* SUCCESS */}
      {state === STATE.SUCCESS && (
        <div className="text-center space-y-4 animate-fade-in">
          <div className="flex flex-col items-center gap-3 p-8 bg-slate-800/50 border border-green-500/20 rounded-2xl">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 text-green-400 animate-bounce-gentle">
              <CheckCircle className="w-8 h-8" />
            </div>
            <p className="text-lg font-semibold text-white">Upload Successful!</p>
            <p className="text-sm text-slate-400">
              Your report has been submitted for analysis.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-teal-400 hover:text-teal-300 bg-teal-400/10 hover:bg-teal-400/20 rounded-xl transition-all duration-200"
          >
            <Upload className="w-4 h-4" />
            Upload Another
          </button>
        </div>
      )}

      {/* ERROR */}
      {state === STATE.ERROR && (
        <div className="text-center space-y-4 animate-fade-in">
          <div className="flex flex-col items-center gap-3 p-8 bg-slate-800/50 border border-red-500/20 rounded-2xl">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 text-red-400">
              <XCircle className="w-8 h-8" />
            </div>
            <p className="text-lg font-semibold text-white">Upload Failed</p>
            <p className="text-sm text-red-300/80">{errorMessage}</p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 rounded-xl shadow-lg shadow-teal-500/20 transition-all duration-300 hover:-translate-y-0.5"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Upload
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 rounded-xl transition-all duration-200"
            >
              Choose Different File
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
