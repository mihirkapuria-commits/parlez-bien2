import React, { useState } from 'react';
import { User } from '../../types';
import { FileText, Clock, Award } from 'lucide-react';

interface TCFPrepViewProps {
  currentUser: User;
}

export const TCFPrepView: React.FC<TCFPrepViewProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'listening' | 'grammar' | 'reading' | 'speaking'>('reading');

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 border border-purple-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-600/30 text-purple-300 text-xs font-semibold">
          <FileText className="w-3.5 h-3.5" />
          <span>Official TCF Canada Examination Center</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">TCF Canada Preparation Suite</h1>
        <p className="text-slate-300 text-sm">Managed strictly under France Éducation International standards for Canadian immigration.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        {[
          { id: 'reading', label: 'Compréhension des Écrits (60 min)' },
          { id: 'listening', label: 'Compréhension des Oraux (35 min)' },
          { id: 'grammar', label: 'Maîtrise des structures de la langue (20 min)' },
          { id: 'speaking', label: 'Expression Orale (12 min)' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30'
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
          <h2 className="text-xl font-bold text-white uppercase tracking-wider text-purple-400">
            Section: {activeTab.toUpperCase()}
          </h2>
          <div className="flex items-center space-x-1 text-xs text-slate-400 font-semibold">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Official TCF Format</span>
          </div>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed">
          Practice official TCF Canada multiple-choice questions with instant scoring and detailed grammar explanations in {currentUser.explanationLanguage}.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {[1, 2, 3, 4].map(num => (
            <div key={num} className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">TCF Paper #{num}</span>
                <span className="text-xs text-emerald-400 font-semibold">Level B2 / C1</span>
              </div>
              <h3 className="text-base font-bold text-white">TCF {activeTab.toUpperCase()} Simulation</h3>
              <p className="text-xs text-slate-400">Timed practice paper with scoring report.</p>
              <button className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all">
                Start TCF Exam Paper
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
