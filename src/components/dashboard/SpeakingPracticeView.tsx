import React, { useState } from 'react';
import { User } from '../../types';
import { MOCK_SPEAKING_CHALLENGES } from '../../data/mockData';
import { askGemini } from '../../utils/geminiClient';
import { Mic, Square, Play, Sparkles, Award, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

interface SpeakingPracticeViewProps {
  currentUser: User;
}

export const SpeakingPracticeView: React.FC<SpeakingPracticeViewProps> = ({ currentUser }) => {
  const challenge = MOCK_SPEAKING_CHALLENGES[0];
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const startRecordingSimulation = () => {
    setRecording(true);
    setTranscript('');
    setFeedback(null);

    // Simulate speech transcription after 4 seconds
    setTimeout(() => {
      setRecording(false);
      setTranscript("Bonjour, je m'appelle Aarav Sharma. Je suis ingénieur logiciel avec dix ans d'expérience. Je souhaite immigrer à Montréal au Canada pour offrir un meilleur avenir à ma famille et participer à l'essor technologique de la belle province du Québec.");
    }, 4500);
  };

  const handleEvaluateAI = async () => {
    if (!transcript) return;
    setEvaluating(true);

    const prompt = `Analyze this French student speech for TEF Canada preparation. Provide feedback in ${currentUser.explanationLanguage} covering: 1. Grammar mistakes and corrections, 2. Vocabulary improvements, 3. Pronunciation tips, 4. Fluency assessment. Student speech: "${transcript}"`;
    const res = await askGemini(prompt);

    setFeedback(res);
    setEvaluating(false);
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/30 text-blue-300 text-xs font-semibold">
          <Mic className="w-3.5 h-3.5" />
          <span>15-Minute Speaking Challenge (Expression Orale)</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">{challenge.titleFrench}</h1>
        <p className="text-slate-300 text-sm">{challenge.titleExplanation}</p>
      </div>

      {/* Prompt Card */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-400">Sujet de discussion / Topic</h2>
          <p className="text-lg text-white font-medium leading-relaxed">{challenge.prompt}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Key Vocabulary & Phrases:</span>
          <div className="flex flex-wrap gap-2 pt-1">
            {challenge.sampleKeyPhrases.map((phrase, i) => (
              <span key={i} className="px-3 py-1 rounded-xl bg-indigo-950 text-indigo-300 text-xs font-semibold border border-indigo-800/60">
                {phrase}
              </span>
            ))}
          </div>
        </div>

        {/* Recording Interface */}
        <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 mx-auto flex items-center justify-center shadow-2xl shadow-indigo-600/40 relative">
            {recording && (
              <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-ping opacity-75" />
            )}
            <Mic className={`w-10 h-10 text-white ${recording ? 'animate-pulse text-red-300' : ''}`} />
          </div>

          <div>
            <p className="text-lg font-bold text-white">
              {recording ? "Recording your French voice (Speak clearly)..." : "Ready to speak?"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Microphone active. System will automatically transcribe your speech into written French.
            </p>
          </div>

          <div className="flex justify-center space-x-4">
            {!recording ? (
              <button
                onClick={startRecordingSimulation}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm shadow-lg shadow-red-600/30 transition-all flex items-center space-x-2"
              >
                <Mic className="w-4 h-4" />
                <span>Start Speaking Challenge</span>
              </button>
            ) : (
              <button
                onClick={() => setRecording(false)}
                className="px-8 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all flex items-center space-x-2"
              >
                <Square className="w-4 h-4 text-red-400 fill-red-400" />
                <span>Stop Recording</span>
              </button>
            )}
          </div>
        </div>

        {/* Transcript Result */}
        {transcript && (
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-indigo-500/40 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Your Spoken Transcript (Original)</span>
              <button
                onClick={handleEvaluateAI}
                disabled={evaluating}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition-all flex items-center space-x-1.5"
              >
                {evaluating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Get AI Evaluation & Corrections</span>
              </button>
            </div>
            <p className="text-slate-200 text-sm leading-relaxed italic bg-slate-900 p-4 rounded-xl border border-slate-700">
              "{transcript}"
            </p>
          </div>
        )}

        {/* AI Feedback */}
        {feedback && (
          <div className="p-6 rounded-2xl bg-indigo-950/40 border border-indigo-500/60 space-y-3">
            <div className="flex items-center space-x-2 text-indigo-300 font-bold text-sm">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span>AI Speaking & Grammar Feedback (Explained in {currentUser.explanationLanguage})</span>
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
