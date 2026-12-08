import React from 'react';
import { User } from '../../types';
import { BookOpen, Award, Flame, Zap, ArrowRight, CheckCircle2, Play } from 'lucide-react';

interface MyLearningViewProps {
  currentUser: User;
  onNavigateModule: (mod: string) => void;
}

export const MyLearningView: React.FC<MyLearningViewProps> = ({ currentUser, onNavigateModule }) => {
  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-7xl mx-auto">
      
      {/* Welcome Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/50 to-slate-900 border border-indigo-500/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-600/30 text-indigo-300 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>Target: {currentUser.objective === 'tef_canada' ? 'TEF Canada Immersion' : 'French Mastery'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Bonjour, {currentUser.name}! 🇫🇷
          </h1>
          <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
            Your French learning journey is active with explanation in <span className="text-indigo-400 font-bold">{currentUser.explanationLanguage}</span>. Continue your daily streak to achieve C1/B2 Canadian immigration goals.
          </p>
        </div>

        <div className="flex items-center space-x-4 z-10 bg-slate-900/80 p-4 rounded-2xl border border-slate-700/80">
          <div className="text-center px-4 border-r border-slate-700">
            <div className="flex items-center justify-center space-x-1 text-amber-400 font-black text-2xl">
              <Flame className="w-6 h-6 fill-amber-400" />
              <span>{currentUser.streak}</span>
            </div>
            <span className="text-[10px] uppercase font-semibold text-slate-400">Day Streak</span>
          </div>
          <div className="text-center px-4">
            <div className="flex items-center justify-center space-x-1 text-indigo-400 font-black text-2xl">
              <Award className="w-6 h-6" />
              <span>{currentUser.xp}</span>
            </div>
            <span className="text-[10px] uppercase font-semibold text-slate-400">Total XP</span>
          </div>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div 
          onClick={() => onNavigateModule('ai_teacher')}
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all cursor-pointer group space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">AI French Teacher</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Ask grammar questions, practise conversations, and receive instant explanations in {currentUser.explanationLanguage}.
            </p>
          </div>
          <div className="flex items-center space-x-1 text-xs font-bold text-indigo-400">
            <span>Start Session</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div 
          onClick={() => onNavigateModule('tef_prep')}
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-red-500/50 transition-all cursor-pointer group space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-red-600/20 text-red-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-red-300 transition-colors">TEF Canada Exam Suite</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Timed mock tests for Compréhension Écrite, Orale, Expression Écrite & Orale mapped to official IRCC scoring.
            </p>
          </div>
          <div className="flex items-center space-x-1 text-xs font-bold text-red-400">
            <span>Practice Exam</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        <div 
          onClick={() => onNavigateModule('speaking')}
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all cursor-pointer group space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">15-Min Speaking Challenge</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Speak fluently on simulated immigration interview topics and get detailed AI feedback on pronunciation and fluency.
            </p>
          </div>
          <div className="flex items-center space-x-1 text-xs font-bold text-blue-400">
            <span>Start Challenge</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

      {/* Curriculum Progress */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <h2 className="text-xl font-bold text-white">Curriculum Progress (CEFR B1/B2)</h2>
        
        <div className="space-y-4">
          {[
            { module: 'Module 1: Fondations et Grammaire Quotidienne', progress: 100, status: 'Completed' },
            { module: 'Module 2: Vocabulaire Professionnel & Immigration', progress: 85, status: 'In Progress' },
            { module: 'Module 3: TEF Canada Expression Écrite & Lettres', progress: 40, status: 'In Progress' },
            { module: 'Module 4: Expression Orale & Entretiens Simulés', progress: 20, status: 'In Progress' },
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-white">{item.module}</span>
                <span className="text-indigo-400">{item.progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" 
                  style={{ width: `${item.progress}%` }} 
                />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
