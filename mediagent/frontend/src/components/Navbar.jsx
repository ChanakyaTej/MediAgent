import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Stethoscope, Menu, X, Home, Upload, Clock } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/history', label: 'History', icon: Clock },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change (resize)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const linkClasses = ({ isActive }) =>
    `relative flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
      isActive
        ? 'text-teal-400'
        : 'text-slate-300 hover:text-teal-400 hover:bg-white/5'
    }`;

  const mobileLinkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
      isActive
        ? 'text-teal-400 bg-teal-400/10 border border-teal-400/20'
        : 'text-slate-300 hover:text-teal-400 hover:bg-white/5'
    }`;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-slate-900/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20'
          : 'bg-slate-900/80 backdrop-blur-xl border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink
            to="/"
            className="group flex items-center gap-2.5 shrink-0"
            onClick={() => setIsOpen(false)}
          >
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 shadow-lg shadow-teal-500/20 group-hover:shadow-teal-500/40 transition-shadow duration-300">
              <Stethoscope className="w-5 h-5 text-white" />
              {/* Glow */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm -z-10" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              Medi<span className="text-teal-400">Agent</span>
            </span>
          </NavLink>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClasses} end={link.to === '/'}>
                {({ isActive }) => (
                  <>
                    <link.icon className="w-4 h-4" />
                    {link.label}
                    {/* Active indicator bar */}
                    <span
                      className={`absolute -bottom-[1px] left-3 right-3 h-0.5 rounded-full bg-teal-400 transition-all duration-300 ${
                        isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden relative flex items-center justify-center w-10 h-10 rounded-xl text-slate-300 hover:text-teal-400 hover:bg-white/5 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            <span
              className={`absolute transition-all duration-300 ${
                isOpen ? 'rotate-0 opacity-100' : 'rotate-90 opacity-0'
              }`}
            >
              <X className="w-5 h-5" />
            </span>
            <span
              className={`absolute transition-all duration-300 ${
                isOpen ? '-rotate-90 opacity-0' : 'rotate-0 opacity-100'
              }`}
            >
              <Menu className="w-5 h-5" />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`md:hidden transition-all duration-400 ease-in-out overflow-hidden ${
          isOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 pb-4 pt-1 space-y-1 border-t border-white/5">
          {navLinks.map((link, idx) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={mobileLinkClasses}
              end={link.to === '/'}
              onClick={() => setIsOpen(false)}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
