import React, { useEffect, useState } from 'react';
import { User, ChatMessage } from '../../types';
import { askGemini } from '../../utils/geminiClient';
import { Send, Mic, Volume2, Sparkles, User as UserIcon, Bot, RefreshCw } from 'lucide-react';

interface AITeacherViewProps {
  currentUser: User;
}

export const AITeacherView: React.FC<AITeacherViewProps> = ({ currentUser }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'teacher',
      text: `Bonjour ${currentUser.name}! Je suis votre professeur particulier de français chez ParlezBien. Comment puis-je vous aider aujourd'hui dans votre préparation pour le TEF Canada ? (Explications en ${currentUser.explanationLanguage})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  const trialEnd = currentUser.subscription.trialStartedAt + currentUser.subscription.trialDurationMinutes * 60000;
  const remaining = Math.max(0, trialEnd - now);
  const trialClock = `${String(Math.floor(remaining / 3600000)).padStart(2,'0')}:${String(Math.floor((remaining % 3600000) / 60000)).padStart(2,'0')}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2,'0')}`;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsgText = input;
    const userMsg: ChatMessage = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const systemInstruction = `You are ParlezBien's expert, patient French tutor. The learner's current CEFR level is ${currentUser.proficiency || 'A1'}. Their learning objective is ${currentUser.objective || 'general French learning'}. Explain concepts in ${currentUser.explanationLanguage}. Teach French accurately and progressively at the learner's level. When correcting French, show: (1) the original sentence, (2) the corrected sentence, (3) a clear explanation in ${currentUser.explanationLanguage}, and (4) one short practice example. Use simple language for beginners. For TEF Canada or TCF Canada learners, explain exam-relevant usage without inventing official scores. Be encouraging, concise, and never pretend that a learner has spoken or written something they have not provided.`;

    try {
      const recentConversation = [...messages.slice(-8), userMsg]
        .map(message => `${message.sender === 'user' ? 'Student' : 'Teacher'}: ${message.text}`)
        .join('\\n\\n');
      const aiResponseText = await askGemini(recentConversation, systemInstruction);

      const teacherMsg: ChatMessage = {
        id: 'tch-' + Date.now(),
        sender: 'teacher',
        text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, teacherMsg]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gemini could not answer. Please try again.';
      setMessages(prev => [...prev, {
        id: 'err-' + Date.now(),
        sender: 'teacher',
        text: `I could not connect to the AI teacher: ${message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-800 mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <span>AI French Teacher</span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 text-xs border border-indigo-800">
                {currentUser.explanationLanguage} Mode
              </span>
            </h1>
            <p className="text-xs text-slate-400">Ask questions, correct grammar, and practise conversation for TEF/TCF Canada</p>
            {currentUser.role !== 'admin' && currentUser.subscription.trialActive && <p className="text-xs text-amber-300 mt-1">Free trial time remaining: <span className="font-bold tabular-nums">{trialClock}</span></p>}
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setMode('text')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'text' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Text Chat
          </button>
          <button
            onClick={() => setMode('voice')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'voice' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Voice Mode
          </button>
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-6">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${
              msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-indigo-600/30 border border-indigo-400 text-indigo-200'
            }`}>
              {msg.sender === 'user' ? currentUser.name.charAt(0) : <Sparkles className="w-4 h-4 text-indigo-300" />}
            </div>

            <div className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-blue-600 text-white rounded-tr-none'
                : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none shadow-xl'
            }`}>
              <div className="whitespace-pre-wrap">{msg.text}</div>
              
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/60 text-[10px] text-slate-400">
                <span>{msg.timestamp}</span>
                {msg.sender === 'teacher' && (
                  <button
                    onClick={() => speakText(msg.text)}
                    className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-400 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-indigo-300 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-sm">
              Professeur AI is formulating explanation in {currentUser.explanationLanguage}...
            </div>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="relative">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={`Posez une question en français ou en ${currentUser.explanationLanguage}...`}
          className="w-full pl-4 pr-28 py-4 rounded-2xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 shadow-xl"
        />
        <div className="absolute right-2.5 top-2.5 flex items-center space-x-2">
          {mode === 'voice' && (
            <button
              type="button"
              onClick={() => {
                setInput("Bonjour professeur, expliquez-moi la règle du subjonctif.");
              }}
              className="p-2.5 rounded-xl bg-red-600/20 text-red-400 hover:bg-red-600/30 transition-colors animate-pulse"
              title="Simulate Voice Input"
            >
              <Mic className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 transition-all shadow-md shadow-indigo-600/30 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

    </div>
  );
};
