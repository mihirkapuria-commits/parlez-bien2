import React, { useState } from 'react';
import { User } from '../../types';
import { MOCK_LISTENING_EXERCISES } from '../../data/mockData';
import { Headphones, Play, CheckCircle2, AlertCircle } from 'lucide-react';

interface ListeningPracticeViewProps {
  currentUser: User;
}

export const ListeningPracticeView: React.FC<ListeningPracticeViewProps> = ({ currentUser }) => {
  const exercise = MOCK_LISTENING_EXERCISES[0];
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const handleSelectOption = (qId: number, optIdx: number) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-600/30 text-amber-300 text-xs font-semibold">
          <Headphones className="w-3.5 h-3.5" />
          <span>Listening Practice (Compréhension Orale)</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">{exercise.title}</h1>
        <p className="text-slate-300 text-sm">Level: {exercise.level} • Duration: {exercise.audioDuration}</p>
      </div>

      {/* Audio Player Simulator */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                if ('speechSynthesis' in window) {
                  const utterance = new SpeechSynthesisUtterance(exercise.audioScript);
                  utterance.lang = 'fr-FR';
                  window.speechSynthesis.speak(utterance);
                }
              }}
              className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 hover:scale-105 transition-transform"
            >
              <Play className="w-6 h-6 fill-white ml-0.5" />
            </button>
            <div>
              <h3 className="text-base font-bold text-white">Audio Track: Montréal STM Transit Announcement</h3>
              <p className="text-xs text-slate-400">Click play to listen to authentic French pronunciation</p>
            </div>
          </div>

          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs border border-slate-700 transition-colors"
          >
            {showTranscript ? "Hide Transcript" : "Show Transcript"}
          </button>
        </div>

        {showTranscript && (
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-indigo-500/30 text-slate-200 text-sm leading-relaxed space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block">Audio Transcript:</span>
            <p className="font-serif italic">"{exercise.audioScript}"</p>
          </div>
        )}

        {/* Questions */}
        <div className="space-y-6 pt-4 border-t border-slate-800">
          <h3 className="text-lg font-bold text-white">Comprehension Questions</h3>

          {exercise.questions.map(q => {
            const isAnswered = selectedAnswers[q.id] !== undefined;
            const isCorrect = selectedAnswers[q.id] === q.correctIndex;

            return (
              <div key={q.id} className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-4">
                <p className="text-sm font-semibold text-white">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[q.id] === optIdx;
                    let btnStyle = "bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-500";
                    if (isSelected) {
                      btnStyle = "bg-indigo-600/30 border-indigo-500 text-indigo-200 font-bold";
                    }
                    if (submitted) {
                      if (optIdx === q.correctIndex) btnStyle = "bg-emerald-950 border-emerald-500 text-emerald-200 font-bold";
                      else if (isSelected && !isCorrect) btnStyle = "bg-red-950 border-red-500 text-red-200";
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`p-3.5 rounded-xl border text-left text-xs transition-all ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="p-3 rounded-xl bg-slate-900 text-xs text-slate-300 border border-slate-700">
                    <span className="font-bold text-indigo-400">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted ? (
            <button
              onClick={handleSubmit}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all"
            >
              Submit Answers & Check Score
            </button>
          ) : (
            <button
              onClick={() => { setSubmitted(false); setSelectedAnswers({}); }}
              className="px-8 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all"
            >
              Try Again
            </button>
          )}

        </div>

      </div>

    </div>
  );
};
