import React, { useState } from 'react';
import { User } from '../../types';
import { MOCK_WRITING_TASKS } from '../../data/mockData';
import { askGemini } from '../../utils/geminiClient';
import { PenTool, Sparkles, CheckCircle2, RefreshCw } from 'lucide-react';

interface WritingCoachViewProps {
  currentUser: User;
}

export const WritingCoachView: React.FC<WritingCoachViewProps> = ({ currentUser }) => {
  const task = MOCK_WRITING_TASKS[0];
  const [text, setText] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCheckWriting = async () => {
    if (!text.trim()) return;
    setEvaluating(true);

    const prompt = `You are a strict TEF Canada writing examiner. Analyze this French writing task response. Provide feedback in ${currentUser.explanationLanguage} covering: 1. Grammar corrections, 2. Vocabulary improvements for C1/B2 level, 3. Sentence structure advice, 4. Estimated TEF band. Prompt: "${task.prompt}". Student text: "${text}"`;
    const res = await askGemini(prompt);

    setFeedback(res);
    setEvaluating(false);
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-600/30 text-emerald-300 text-xs font-semibold">
          <PenTool className="w-3.5 h-3.5" />
          <span>Writing & Grammar Coach (Expression Écrite)</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">{task.title}</h1>
        <p className="text-slate-300 text-sm">Suggested word count: {task.suggestedWordCount} words</p>
      </div>

      {/* Writing Prompt */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Task Instructions</h2>
          <p className="text-base text-white leading-relaxed">{task.prompt}</p>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
            Your French Response ({text.split(/\s+/).filter(Boolean).length} words):
          </label>
          <textarea
            rows={8}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Rédigez votre texte en français ici..."
            className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 shadow-xl font-serif leading-relaxed"
          />
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleCheckWriting}
            disabled={evaluating || !text.trim()}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            {evaluating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Analyze Grammar & Get AI Corrections</span>
          </button>
        </div>

        {feedback && (
          <div className="p-6 rounded-2xl bg-indigo-950/40 border border-indigo-500/60 space-y-3">
            <div className="flex items-center space-x-2 text-indigo-300 font-bold text-sm">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span>AI Writing Evaluation (Explained in {currentUser.explanationLanguage})</span>
            </div>
            <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap bg-slate-900 p-4 rounded-xl border border-indigo-900/50">
              {feedback}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
