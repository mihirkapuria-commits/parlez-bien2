import React from 'react';
import { User } from '../../types';
import { TrendingUp, Award, Flame, Zap, CheckCircle2 } from 'lucide-react';

interface MyProgressViewProps {
  currentUser: User;
}

export const MyProgressView: React.FC<MyProgressViewProps> = ({ currentUser }) => {
  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-600/30 text-indigo-300 text-xs font-semibold">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>My Learning Progress & Analytics</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Performance Dashboard</h1>
        <p className="text-slate-300 text-sm">Track your daily streak, XP gains, and exam readiness for TEF/TCF Canada.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Streak</span>
          <div className="flex items-center space-x-2 text-3xl font-black text-amber-400">
            <Flame className="w-8 h-8 fill-amber-400" />
            <span>{currentUser.streak} Days</span>
          </div>
          <p className="text-xs text-slate-400">Consistent daily study for immigration success.</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total XP Earned</span>
          <div className="flex items-center space-x-2 text-3xl font-black text-indigo-400">
            <Zap className="w-8 h-8" />
            <span>{currentUser.xp} XP</span>
          </div>
          <p className="text-xs text-slate-400">Earned through lessons, AI chat, and reading.</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Estimated Level</span>
          <div className="flex items-center space-x-2 text-3xl font-black text-emerald-400">
            <Award className="w-8 h-8" />
            <span>{currentUser.proficiency} (B2 Target)</span>
          </div>
          <p className="text-xs text-slate-400">Aligned with CLB 7/8 Canadian immigration bands.</p>
        </div>

      </div>

    </div>
  );
};
