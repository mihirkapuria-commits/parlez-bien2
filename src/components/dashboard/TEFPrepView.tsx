import React, { useState } from 'react';
import { User } from '../../types';
import { Award, Clock, FileText, CheckCircle2, ArrowRight } from 'lucide-react';

interface TEFPrepViewProps {
  currentUser: User;
}

export const TEFPrepView: React.FC<TEFPrepViewProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'reading' | 'listening' | 'writing' | 'speaking'>('reading');

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-red-950 via-indigo-950 to-slate-900 border border-red-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-600/30 text-red-300 text-xs font-semibold">
          <Award className="w-3.5 id-3.5" />
          <span>Official TEF Canada Examination Center</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">TEF Canada Preparation Suite</h1>
        <p className="text-slate-300 text-sm">Designed strictly according to CCI Paris examination guidelines for IRCC Canadian immigration.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        {[
          { id: 'reading', label: 'Compréhension Écrite (60 min)' },
          { id: 'listening', label: 'Compréhension Orale (40 min)' },
          { id: 'writing', label: 'Expression Écrite (60 min)' },
          { id: 'speaking', label: 'Expression Orale (15 min)' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white uppercase tracking-wider text-red-400">
            Section: {activeTab.toUpperCase()}
          </h2>
          <div className="flex items-center space-x-1 text-xs text-slate-400 font-semibold">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Timed Examination Simulation</span>
          </div>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed">
          This section contains official-style practice questions calibrated to TEF Canada levels C1/B2. Complete all tasks under timed conditions to accurately gauge your immigration score.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {[1, 2, 3, 4].map(num => (
            <div key={num} className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Test Module {num}</span>
                <span className="text-xs text-emerald-400 font-semibold">10 Questions</span>
              </div>
              <h3 className="text-base font-bold text-white">TEF {activeTab.toUpperCase()} Practice Paper #{num}</h3>
              <p className="text-xs text-slate-400">Includes detailed answer key and explanations in {currentUser.explanationLanguage}.</p>
              <button className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all">
                Start Timed Test
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
