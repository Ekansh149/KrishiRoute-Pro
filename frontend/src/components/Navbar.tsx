import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser, UserButton, SignInButton } from '@clerk/clerk-react';
import { useLanguage } from '../context/LanguageContext';
import { ChevronRight, LogIn } from 'lucide-react';

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { user, isLoaded } = useUser();
  const [role, setRole] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoaded && user) {
      // Fetch user profile from MongoDB to check role
      const fetchRole = async () => {
        try {
          const res = await fetch(`http://localhost:3001/api/auth/profile/${user.id}`);
          const data = await res.json();
          if (res.ok && data.success) {
            setRole(data.user.role);
          }
        } catch (err) {
          console.error('Error fetching role in Navbar:', err);
        }
      };
      fetchRole();
    } else {
      setRole(null);
    }
  }, [isLoaded, user]);

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-white text-lg shadow-lg shadow-primary/25">
            🚜
          </span>
          <span className="font-heading font-bold text-slate-800">{t.brandName}</span>
        </Link>

        {/* Center / Right links */}
        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            {t.liveApi}
          </span>

          {/* Role-specific navigations */}
          {isLoaded && user && role && role !== 'None' && (
            <Link
              to="/logistics"
              className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-primary transition px-2 py-1"
            >
              Logistics
            </Link>
          )}

          {/* Language Switcher Dropdown */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold py-1.5 px-2 rounded-xl border border-slate-200 outline-none cursor-pointer transition"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
            <option value="pa">ਪੰਜਾਬੀ</option>
            <option value="mr">मराठी</option>
            <option value="te">తెలుగు</option>
          </select>

          {/* Auth Button */}
          {isLoaded ? (
            user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1.5 rounded-full">
                  {role === 'Farmer' ? '🧑‍🌾 Farmer' : role === 'Transporter' ? '🚛 Transporter' : 'User'}
                </span>
                <UserButton afterSignOutUrl="/" />
              </div>
            ) : (
              <SignInButton mode="modal">
                <button className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-primary text-white font-semibold text-xs sm:text-sm hover:bg-primary-hover transition shadow-sm">
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In
                </button>
              </SignInButton>
            )
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" />
          )}

          {/* Mandi Finder Link */}
          {(!role || role === 'Farmer') && (
            <a
              href="/#calculator"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-primary text-white font-semibold text-xs sm:text-sm hover:bg-primary-hover transition"
            >
              {t.findBestMandi}
              <ChevronRight className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}
