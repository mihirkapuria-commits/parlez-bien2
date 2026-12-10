import React, { useEffect, useState } from 'react';
import { 
  BookOpen, 
  MessageSquare, 
  Mic, 
  Volume2, 
  PenTool, 
  Headphones, 
  Award, 
  FileText, 
  TrendingUp, 
  Compass, 
  Landmark, 
  Shield, 
  LogOut,
  Sparkles
} from 'lucide-react';
import { User, ExplanationLanguage } from '../../types';
import { getUIText } from '../../utils/localization';

interface DashboardSidebarProps {
  activeModule: string;
  onSelectModule: (module: string) => void;
  currentUser: User;
  onLogout: () => void;
  onOpenCheckout: () => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeModule,
  onSelectModule,
  currentUser,
  onLogout,
  onOpenCheckout
}) => {
  const lang = currentUser.explanationLanguage;
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  const trialEnd = currentUser.subscription.trialStartedAt + currentUser.subscription.trialDurationMinutes * 60000;
  const remaining = Math.max(0, trialEnd - now);
  const trialClock = `${String(Math.floor(remaining / 3600000)).padStart(2,'0')}:${String(Math.floor((remaining % 3600000) / 60000)).padStart(2,'0')}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2,'0')}`;

  const menuItems = [
    { id: 'learning', label: getUIText(lang, 'dashboard') || 'My Learning', icon: BookOpen },
    { id: 'ai_teacher', label: getUIText(lang, 'aiTeacher') || 'AI French Teacher', icon: MessageSquare, badge: 'AI' },
    { id: 'speaking', label: getUIText(lang, 'speakingPractice') || 'Speaking Practice', icon: Mic },
    { id: 'reading', label: getUIText(lang, 'readingCoach') || 'Reading & Pronunciation', icon: Volume2 },
    { id: 'writing', label: getUIText(lang, 'writingCoach') || 'Writing & Grammar', icon: PenTool },
    { id: 'listening', label: getUIText(lang, 'listeningPractice') || 'Listening Practice', icon: Headphones },
    { id: 'tef_prep', label: getUIText(lang, 'tefPrep') || 'TEF Canada Prep', icon: Award, highlight: true },
    { id: 'tcf_prep', label: getUIText(lang, 'tcfPrep') || 'TCF Canada Prep', icon: FileText, highlight: true },
    { id: 'mock_exams', label: getUIText(lang, 'mockExams') || 'Mock Examinations', icon: Award },
    { id: 'progress', label: getUIText(lang, 'myProgress') || 'My Progress', icon: TrendingUp },
    { id: 'explore', label: getUIText(lang, 'exploreFrench') || 'Explore French', icon: Compass },
    { id: 'culture', label: getUIText(lang, 'historyCulture') || 'History & Culture', icon: Landmark },
    ...(currentUser.role === 'admin' ? [{ id: 'admin', label: 'Admin Dashboard', icon: Shield }] : []),
  ];

  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-red-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <span className="text-white font-black text-xl tracking-tighter">PB</span>
        </div>
        <div>
          <span className="text-xl font-bold text-white tracking-tight">ParlezBien</span>
          <span className="block text-[10px] text-indigo-300 font-medium">Student Portal</span>
        </div>
      </div>

      {/* Subscription Status Card */}
      <div className="mx-4 my-4 p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Account Status</span>
          {currentUser.subscription.active ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 font-bold text-[10px] border border-emerald-800">
              Active (3 Yrs)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 font-bold text-[10px] border border-amber-800">
              Free Trial
            </span>
          )}
        </div>
        {currentUser.subscription.trialActive && remaining > 0 && currentUser.role !== 'admin' && <div className="text-xs text-slate-300">Time remaining: <span className="font-bold text-amber-300 tabular-nums">{trialClock}</span></div>}
        {!currentUser.subscription.active && !currentUser.subscription.trialActive && currentUser.role !== 'admin' && (
          <button
            onClick={onOpenCheckout}
            className="w-full py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-red-600/20 transition-all flex items-center justify-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Upgrade Full Access (₹35k)</span>
          </button>
        )}
      </div>

      {/* Nav Menu Items */}
      <div className="flex-1 overflow-y-auto px-4 space-y-1.5 py-2">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectModule(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : item.highlight
                  ? 'text-indigo-300 hover:bg-slate-800/80 border border-indigo-500/20'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-indigo-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-indigo-500 text-white rounded-md">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between">
        <div className="flex items-center space-x-3 truncate">
          <div className="w-9 h-9 rounded-full bg-indigo-600/40 border border-indigo-400 flex items-center justify-center font-bold text-indigo-200 flex-shrink-0">
            {currentUser.name.charAt(0)}
          </div>
          <div className="truncate">
            <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{currentUser.explanationLanguage} • {currentUser.proficiency}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          title="Logout"
          className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors flex-shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

    </aside>
  );
};
