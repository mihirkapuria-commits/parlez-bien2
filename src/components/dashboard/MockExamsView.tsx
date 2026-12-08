import React from 'react';
import { User } from '../../types';
import { Award, Clock, CheckCircle2, Play } from 'lucide-react';

interface MockExamsViewProps {
  currentUser: User;
}

export const MockExamsView: React.FC<MockExamsViewProps> = ({ currentUser }) => {
  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-600/30 text-indigo-300 text-xs font-semibold">
          <Award className="w-3.5 h-3.5" />
          <span>Full-Length Mock Examinations</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Timed Immigration Exams</h1>
        <p className="text-slate-300 text-sm">Simulate the exact pressure and timing of official TEF and TCF Canada test centers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: 'TEF Canada Full Grand Mock #1', duration: '3 Hours 15 Min', type: 'TEF Canada', desc: 'Complete test covering Reading, Listening, Writing, and Speaking.' },
          { title: 'TCF Canada Full Grand Mock #1', duration: '2 Hours 45 Min', type: 'TCF Canada', desc: 'Official format covering Compréhension des écrits, oraux, structure et expression.' },
        ].map((exam, idx) => (
          <div key={idx} className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 text-xs font-bold border border-indigo-800">
                {exam.type}
              </span>
              <h3 className="text-xl font-bold text-white">{exam.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{exam.desc}</p>
              <div className="flex items-center space-x-2 text-xs text-amber-400 font-semibold pt-2">
                <Clock className="w-4 h-4" />
                <span>{exam.duration}</span>
              </div>
            </div>

            <button className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2">
              <Play className="w-4 h-4 fill-white" />
              <span>Start Timed Grand Mock</span>
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};
