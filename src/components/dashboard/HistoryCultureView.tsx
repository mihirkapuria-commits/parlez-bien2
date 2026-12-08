import React, { useState } from 'react';
import { User } from '../../types';
import { MOCK_CULTURAL_ARTICLES } from '../../data/mockData';
import { Landmark, BookOpen, CheckCircle2 } from 'lucide-react';

interface HistoryCultureViewProps {
  currentUser: User;
}

export const HistoryCultureView: React.FC<HistoryCultureViewProps> = ({ currentUser }) => {
  const [selectedArticle, setSelectedArticle] = useState(MOCK_CULTURAL_ARTICLES[0]);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/30 text-blue-300 text-xs font-semibold">
          <Landmark className="w-3.5 h-3.5" />
          <span>Discover France and the French Language</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">History & Culture</h1>
        <p className="text-slate-300 text-sm">Explore French history, literature, architecture, and the Francophonie across Canada and the world.</p>
      </div>

      {/* Article Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MOCK_CULTURAL_ARTICLES.map(article => (
          <div
            key={article.id}
            onClick={() => { setSelectedArticle(article); setQuizSubmitted(false); setQuizAnswers({}); }}
            className={`p-6 rounded-3xl bg-slate-900 border cursor-pointer transition-all space-y-3 ${
              selectedArticle.id === article.id ? 'border-indigo-500 shadow-xl shadow-indigo-600/20' : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <span className="px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 text-xs font-bold border border-indigo-800 uppercase">
              {article.category} • {article.readTime} read
            </span>
            <h3 className="text-xl font-bold text-white">{article.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{article.summary}</p>
          </div>
        ))}
      </div>

      {/* Selected Article Reading & Quiz */}
      <div className="p-8 lg:p-10 rounded-3xl bg-slate-900 border border-slate-800 space-y-8">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">{selectedArticle.title}</h2>
          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-serif">
            {selectedArticle.content}
          </p>
        </div>

        {selectedArticle.quiz && selectedArticle.quiz.length > 0 && (
          <div className="space-y-6 pt-6 border-t border-slate-800">
            <h3 className="text-lg font-bold text-white">Comprehension Quiz</h3>
            {selectedArticle.quiz.map((q, qIdx) => (
              <div key={qIdx} className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-4">
                <p className="text-sm font-semibold text-white">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = quizAnswers[qIdx] === optIdx;
                    let btnStyle = "bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-500";
                    if (isSelected) btnStyle = "bg-indigo-600/30 border-indigo-500 text-indigo-200 font-bold";
                    if (quizSubmitted && optIdx === q.correctIndex) btnStyle = "bg-emerald-950 border-emerald-500 text-emerald-200 font-bold";

                    return (
                      <button
                        key={optIdx}
                        onClick={() => {
                          if (!quizSubmitted) setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
                        }}
                        className={`p-3.5 rounded-xl border text-left text-xs transition-all ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <div className="p-3 rounded-xl bg-slate-900 text-xs text-slate-300 border border-slate-700">
                    <span className="font-bold text-indigo-400">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            ))}

            {!quizSubmitted ? (
              <button
                onClick={() => setQuizSubmitted(true)}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all"
              >
                Submit Quiz Answers
              </button>
            ) : (
              <button
                onClick={() => { setQuizSubmitted(false); setQuizAnswers({}); }}
                className="px-8 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all"
              >
                Retry Quiz
              </button>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
