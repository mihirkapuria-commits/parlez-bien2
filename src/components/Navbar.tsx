import React from 'react';
import { User, ExplanationLanguage } from '../types';
import { getUIText } from '../utils/localization';
import { Globe, BookOpen, Shield, LogOut, User as UserIcon, Sparkles } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onSelectLanguage: (lang: ExplanationLanguage) => void;
  onNavigateHome: () => void;
  onOpenDashboard: () => void;
  onOpenAdmin: () => void;
  onOpenCheckout: () => void;
}

const LANGUAGES: ExplanationLanguage[] = ['English', 'Hindi', 'Gujarati', 'Marathi', 'Tamil', 'Kannada'];

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onOpenAuth,
  onLogout,
  onSelectLanguage,
  onNavigateHome,
  onOpenDashboard,
  onOpenAdmin,
  onOpenCheckout
}) => {
  const currentLang = currentUser?.explanationLanguage || 'English';

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white shadow-xl border-b border-indigo-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div 
          onClick={onNavigateHome}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-red-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <span className="text-white font-black text-2xl tracking-tighter">PB</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                ParlezBien
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold bg-red-600/30 text-red-300 rounded-full border border-red-500/30">
                TEF / TCF Canada
              </span>
            </div>
            <p className="text-xs text-indigo-300 font-medium tracking-wide">
              Learn French. Speak with Confidence.
            </p>
          </div>
        </div>

        {/* Navigation & Actions */}
        <div className="flex items-center space-x-4">
          
          {/* Language Selector Dropdown */}
          <div className="relative group">
            <button className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors border border-slate-700">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span className="hidden md:inline">{currentLang}</span>
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 hidden group-hover:block z-50">
              <div className="px-3 py-1 text-xs text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-700 mb-1">
                Explanation Language
              </div>
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  onClick={() => onSelectLanguage(lang)}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-indigo-600/30 transition-colors flex items-center justify-between ${
                    currentLang === lang ? 'text-indigo-300 font-bold bg-indigo-900/40' : 'text-slate-200'
                  }`}
                >
                  <span>{lang}</span>
                  {currentLang === lang && <span className="text-indigo-400">✓</span>}
                </button>
              ))}
            </div>
          </div>

          {currentUser ? (
            <div className="flex items-center space-x-3">
              {currentUser.role === 'admin' && (
                <button
                  onClick={onOpenAdmin}
                  className="hidden lg:flex items-center space-x-1 px-3 py-2 rounded-lg bg-amber-600/20 text-amber-300 border border-amber-500/30 text-sm font-semibold hover:bg-amber-600/30 transition-colors"
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin Panel</span>
                </button>
              )}

              <button
                onClick={onOpenDashboard}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30 transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>{getUIText(currentLang, 'dashboard')}</span>
              </button>

              {!currentUser.subscription.active && (
                <button
                  onClick={onOpenCheckout}
                  className="hidden sm:flex items-center space-x-1 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-sm font-bold shadow-lg shadow-red-600/30 animate-pulse"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Upgrade (₹35k)</span>
                </button>
              )}

              <div className="flex items-center space-x-2 pl-2 border-l border-slate-700">
                <div className="w-9 h-9 rounded-full bg-indigo-600/40 border border-indigo-400 flex items-center justify-center font-bold text-indigo-200">
                  {currentUser.name.charAt(0)}
                </div>
                <button
                  onClick={onLogout}
                  title="Logout"
                  className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 text-sm font-semibold text-slate-200 hover:text-white transition-colors"
              >
                {getUIText(currentLang, 'login')}
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-5 py-2.5 text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5"
              >
                {getUIText(currentLang, 'startLearning')}
              </button>
            </div>
          )}

        </div>
      </div>
    </header>
  );
};
