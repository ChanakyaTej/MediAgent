import { Routes, Route, Link } from 'react-router-dom';
import { Home, FileQuestion } from 'lucide-react';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import ReportDetailsPage from './pages/ReportDetailsPage';
import HistoryPage from './pages/HistoryPage';

function NotFoundPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4">
      <div className="text-center">
        {/* Large 404 */}
        <div className="relative mb-6">
          <span className="text-[10rem] md:text-[14rem] font-black text-slate-100 leading-none select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center shadow-lg border border-slate-100">
              <FileQuestion className="w-10 h-10 text-teal-500" />
            </div>
          </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          Page Not Found
        </h1>
        <p className="text-slate-500 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 px-8 py-4 rounded-xl font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5"
        >
          <Home className="w-5 h-5" />
          Go Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/report/:id" element={<ReportDetailsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-slate-900 border-t border-slate-800 py-8">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-slate-400 text-sm">
              © 2026 MediAgent. AI-powered medical report analysis.
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
