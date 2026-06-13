import { Link } from 'react-router-dom';
import {
  Upload,
  ScanLine,
  Brain,
  Heart,
  Cpu,
  Lightbulb,
  ArrowRight,
  Shield,
  Sparkles,
} from 'lucide-react';

const features = [
  {
    icon: ScanLine,
    title: 'OCR Extraction',
    description:
      'Advanced optical character recognition extracts text from scanned reports, PDFs, and images with high accuracy.',
  },
  {
    icon: Brain,
    title: 'AI Analysis',
    description:
      'Local LLM-powered analysis identifies abnormal values, provides interpretations, and suggests next steps.',
  },
  {
    icon: Heart,
    title: 'Patient-Friendly',
    description:
      'Complex medical jargon is translated into plain language that anyone can understand.',
  },
];

const steps = [
  {
    icon: Upload,
    number: 1,
    title: 'Upload',
    description: 'Upload your medical report in PDF or image format',
  },
  {
    icon: Cpu,
    number: 2,
    title: 'Analyze',
    description: 'Our AI processes and analyzes your report locally',
  },
  {
    icon: Lightbulb,
    number: 3,
    title: 'Understand',
    description: 'Get clear explanations and actionable insights',
  },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      {/* ========== HERO SECTION ========== */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[85vh] flex items-center">
        {/* Decorative grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(circle, #94a3b8 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Floating teal glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/20 blur-3xl rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-cyan-500/10 blur-3xl rounded-full animate-pulse delay-1000" />
        <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-teal-400/10 blur-2xl rounded-full animate-pulse delay-500" />

        <div className="relative z-10 max-w-5xl mx-auto text-center px-4 py-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 rounded-full px-4 py-1.5 mb-8">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span className="text-sm font-medium text-teal-300">
              AI-Powered Medical Analysis
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
            Understand Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">
              Medical Reports
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered analysis that translates complex medical data into
            clear, actionable insights.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/upload"
              className="group inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 px-8 py-4 rounded-xl font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5"
            >
              <Upload className="w-5 h-5" />
              Upload Your Report
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              to="/history"
              className="inline-flex items-center gap-2 text-slate-300 hover:text-teal-400 font-medium transition-colors duration-300 px-6 py-4"
            >
              View History
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-slate-400 text-sm">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-teal-500" />
              <span>100% Local Processing</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-teal-500" />
              <span>HIPAA-Friendly Design</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-teal-500" />
              <span>No Data Leaves Your Machine</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========== FEATURES SECTION ========== */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="text-teal-600 font-semibold text-sm tracking-wide uppercase">
              Features
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">
              Powerful Features
            </h2>
            <p className="text-slate-500 mt-4 max-w-xl mx-auto">
              Everything you need to understand your medical reports, all powered
              by cutting-edge AI running locally on your machine.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center mb-6 group-hover:from-teal-100 group-hover:to-cyan-100 transition-colors duration-300">
                  <Icon className="w-7 h-7 text-teal-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {title}
                </h3>
                <p className="text-slate-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS SECTION ========== */}
      <section className="bg-slate-50 py-20 md:py-28">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="text-teal-600 font-semibold text-sm tracking-wide uppercase">
              Process
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">
              How It Works
            </h2>
            <p className="text-slate-500 mt-4 max-w-xl mx-auto">
              Three simple steps to go from a medical report to clear,
              understandable insights.
            </p>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {/* Connecting dashed line — desktop only */}
            <div className="hidden md:block absolute top-10 left-[20%] right-[20%] h-px border-t-2 border-dashed border-slate-300" />

            {steps.map(({ icon: Icon, number, title, description }) => (
              <div key={number} className="relative text-center group">
                {/* Numbered circle */}
                <div className="relative z-10 mx-auto w-20 h-20 rounded-full bg-white shadow-lg border-2 border-slate-100 flex items-center justify-center mb-6 group-hover:border-teal-300 transition-colors duration-300">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 text-white flex items-center justify-center text-lg font-bold shadow-md shadow-teal-500/25">
                    {number}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mb-3">
                  <Icon className="w-5 h-5 text-teal-600" />
                  <h3 className="text-xl font-bold text-slate-900">{title}</h3>
                </div>

                <p className="text-slate-500 leading-relaxed max-w-xs mx-auto">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== BOTTOM CTA SECTION ========== */}
      <section className="relative bg-gradient-to-r from-slate-900 to-slate-800 py-20">
        {/* Subtle glow */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/5 blur-3xl rounded-full" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-slate-300 text-lg mb-10">
            Upload your first report and see the difference.
          </p>
          <Link
            to="/upload"
            className="group inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 px-8 py-4 rounded-xl font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5"
          >
            <Upload className="w-5 h-5" />
            Upload Your Report
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
