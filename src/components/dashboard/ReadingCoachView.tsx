import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { MOCK_READING_SENTENCES } from '../../data/mockData';
import { Volume2, Play, Pause, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';

interface ReadingCoachViewProps {
  currentUser: User;
}

export const ReadingCoachView: React.FC<ReadingCoachViewProps> = ({ currentUser }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number>(-1);

  const sentence = MOCK_READING_SENTENCES[currentIndex];
  const words = sentence.french.split(' ');

  const handlePlayReading = () => {
    setIsPlaying(true);
    setActiveWordIndex(0);

    // Simulate synchronized word highlighting
    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      if (idx < words.length) {
        setActiveWordIndex(idx);
      } else {
        clearInterval(interval);
        setIsPlaying(false);
        setActiveWordIndex(-1);
      }
    }, 350);

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(sentence.french);
      utterance.lang = 'fr-FR';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/30 text-blue-300 text-xs font-semibold">
          <Volume2 className="w-3.5 h-3.5" />
          <span>Reading & Pronunciation Coach</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Synchronized Pronunciation Practice</h1>
        <p className="text-slate-300 text-sm">Read aloud or listen with real-time word highlighting: <span className="text-emerald-400 font-bold">Green (Spoken)</span>, <span className="text-blue-400 font-bold">Blue (Current)</span>, Normal (Upcoming).</p>
      </div>

      {/* Reading Card */}
      <div className="p-8 lg:p-10 rounded-3xl bg-slate-900 border border-slate-800 space-y-8">
        
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 text-xs font-bold border border-indigo-800">
            Level: {sentence.level}
          </span>
          <span className="text-xs text-slate-400">Sentence {currentIndex + 1} of {MOCK_READING_SENTENCES.length}</span>
        </div>

        {/* Synchronized Highlighting Box */}
        <div className="p-8 rounded-2xl bg-slate-950 border border-slate-800 text-xl sm:text-2xl font-serif text-slate-100 leading-relaxed tracking-wide">
          {words.map((word, i) => {
            let colorClass = "text-slate-300";
            if (activeWordIndex !== -1) {
              if (i < activeWordIndex) colorClass = "text-emerald-400 font-bold";
              else if (i === activeWordIndex) colorClass = "text-blue-400 font-bold underline decoration-blue-500 decoration-2";
            }
            return (
              <span key={i} className={`inline-block mr-2.5 transition-colors duration-200 ${colorClass}`}>
                {word}
              </span>
            );
          })}
        </div>

        {/* Translation */}
        <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-sm text-slate-300">
          <span className="font-semibold text-indigo-400 uppercase text-xs block mb-1">Translation ({currentUser.explanationLanguage}):</span>
          {sentence.translation}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <button
            onClick={handlePlayReading}
            disabled={isPlaying}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{isPlaying ? "Playing & Highlighting..." : "Listen & Highlight Aloud"}</span>
          </button>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <button
              onClick={() => setCurrentIndex((currentIndex + 1) % MOCK_READING_SENTENCES.length)}
              className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all"
            >
              Next Sentence →
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
