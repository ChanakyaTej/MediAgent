import { useNavigate } from 'react-router-dom';
import { Upload, Lightbulb, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import FileUploader from '../components/FileUploader';

const tips = [
  'Ensure the report is clearly visible and not blurry',
  'PDF format generally yields the best results',
  'Reports should be in English for optimal analysis',
  'Maximum file size is 20MB',
];

export default function UploadPage() {
  const navigate = useNavigate();

  const handleUploadComplete = (response) => {
    const reportId = response?.id || response?.report_id;
    if (reportId) {
      toast.success('Report uploaded successfully! Redirecting to analysis...', {
        duration: 2000,
        icon: '🎉',
      });
      setTimeout(() => {
        navigate(`/report/${reportId}`);
      }, 1500);
    } else {
      toast.success('Report uploaded successfully!');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto py-12 px-4">
        {/* Page Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow-md shadow-teal-500/20">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Upload Medical Report
              </h1>
            </div>
          </div>
          <p className="text-slate-500 ml-[60px]">
            Upload a PDF or image of your medical report for AI-powered analysis
          </p>
        </div>

        {/* File Uploader */}
        <div className="mb-10">
          <FileUploader onUploadComplete={handleUploadComplete} />
        </div>

        {/* Tips Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-amber-500" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Tips for Best Results
            </h2>
          </div>

          <ul className="space-y-3">
            {tips.map((tip) => (
              <li key={tip} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" />
                <span className="text-slate-600 leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
