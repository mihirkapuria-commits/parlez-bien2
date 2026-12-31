import React, { useEffect, useRef, useState } from 'react';
import { User, ChatMessage } from '../../types';
import { askGemini } from '../../utils/geminiClient';
import { Send, Mic, Volume2, Sparkles, Bot, RefreshCw, Square, MessageCircle, Languages, Headphones } from 'lucide-react';

interface AITeacherViewProps { currentUser: User; }

type RecognitionResult = { transcript: string };
type RecognitionEvent = { results: ArrayLike<ArrayLike<RecognitionResult>> };
type RecognitionLike = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionLike;
  webkitSpeechRecognition?: new () => RecognitionLike;
};

const TEACHER_IMAGE = '/assets/parlez-teacher.jpg';

export const AITeacherView: React.FC<AITeacherViewProps> = ({ currentUser }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 'welcome', sender: 'teacher',
    text: `Bonjour ${currentUser.name}! Je suis votre professeure de français chez ParlezBien. Nous allons apprendre à votre rythme. Préférez-vous commencer par une conversation, la grammaire ou la préparation au TEF/TCF ?`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceMode, setVoiceMode] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [speechError, setSpeechError] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    setVoiceSupported(Boolean(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition));
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(timer);
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const trialEnd = currentUser.subscription.trialStartedAt + currentUser.subscription.trialDurationMinutes * 60000;
  const remaining = Math.max(0, trialEnd - now);
  const trialClock = `${String(Math.floor(remaining / 3600000)).padStart(2,'0')}:${String(Math.floor((remaining % 3600000) / 60000)).padStart(2,'0')}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2,'0')}`;

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      setSpeechError('Speech playback is not supported by this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (rawText: string) => {
    const userMsgText = rawText.trim();
    if (!userMsgText || loading) return;
    const userMsg: ChatMessage = {
      id: 'usr-' + Date.now(), sender: 'user', text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setSpeechError('');

    const systemInstruction = `You are ParlezBien's expert, patient French tutor. Learner name: ${currentUser.name}. CEFR level: ${currentUser.proficiency || 'A1'}. Objective: ${currentUser.objective || 'general French learning'}. Explain in ${currentUser.explanationLanguage}. Teach French accurately and progressively. When correcting a spoken or written French sentence, show: 1) what the learner said, 2) a natural corrected version, 3) a short explanation in ${currentUser.explanationLanguage}, and 4) one short practice sentence. For speaking practice, respond naturally as a conversation partner and ask only one question at a time. Keep spoken replies concise and easy to say aloud. Be warm, patient and encouraging. For TEF/TCF, teach exam-relevant skills without inventing official scores. Never claim to hear pronunciation details that are not present in the transcript.`;

    try {
      const recentConversation = [...messages.slice(-8), userMsg]
        .map(message => `${message.sender === 'user' ? 'Student' : 'Teacher'}: ${message.text}`)
        .join('\n\n');
      const aiResponseText = await askGemini(recentConversation, systemInstruction);
      const teacherMsg: ChatMessage = {
        id: 'tch-' + Date.now(), sender: 'teacher', text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, teacherMsg]);
      if (voiceMode) speakText(aiResponseText);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Please try again.';
      setMessages(prev => [...prev, {
        id: 'err-' + Date.now(), sender: 'teacher',
        text: `Je suis désolée, je n'arrive pas à me connecter. ${message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally { setLoading(false); }
  };

  const startListening = () => {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setSpeechError('Live microphone input is not available in this browser. Please use Chrome or Edge, or type your answer.');
      return;
    }
    window.speechSynthesis?.cancel();
    setSpeechError('');
    const recognition = new Recognition();
    recognition.lang = 'fr-FR';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = event => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      if (transcript) void sendMessage(transcript);
    };
    recognition.onerror = event => {
      setListening(false);
      setSpeechError(event.error === 'not-allowed'
        ? 'Microphone permission was blocked. Allow microphone access in your browser settings.'
        : 'I could not hear that clearly. Please try again or type your answer.');
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); }
    catch { setListening(false); setSpeechError('The microphone could not start. Please try again.'); }
  };

  const stopListening = () => { recognitionRef.current?.stop(); setListening(false); };

  return (
    <div className="min-h-full bg-[#f5f7fb] text-slate-800 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-indigo-600">ParlezBien · Personal classroom</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Your French lesson</h1>
            <p className="text-sm text-slate-500 mt-1">A patient teacher, a conversation at a time.</p>
            {currentUser.role !== 'admin' && currentUser.subscription.trialActive &&
              <p className="text-xs text-amber-700 mt-2">Free trial remaining: <strong className="tabular-nums">{trialClock}</strong></p>}
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white border border-slate-200 p-1 shadow-sm">
            <button onClick={() => setVoiceMode(false)} className={`px-4 py-2 rounded-full text-sm font-semibold ${!voiceMode ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-900'}`}>Text</button>
            <button onClick={() => setVoiceMode(true)} className={`px-4 py-2 rounded-full text-sm font-semibold ${voiceMode ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-900'}`}>Voice</button>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.85fr)] gap-5">
          <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[650px]">
            <div className="relative bg-slate-900 min-h-[270px] sm:min-h-[340px] overflow-hidden">
              <img src={TEACHER_IMAGE} alt="Your ParlezBien French teacher" className="absolute inset-0 w-full h-full object-cover object-center" onError={event => { event.currentTarget.style.display = 'none'; }} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/10 to-transparent" />
              <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Your AI French teacher
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
                <div className="text-white">
                  <h2 className="text-2xl font-bold">Bonjour, {currentUser.name}!</h2>
                  <p className="text-sm text-white/80 mt-1">On apprend ensemble. Let's learn together.</p>
                </div>
                <div className="rounded-2xl bg-white/15 border border-white/20 backdrop-blur px-3 py-2 text-white text-xs">
                  <span className="block text-white/70">Your level</span><strong>{currentUser.proficiency || 'A1'}</strong>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><MessageCircle size={16} className="text-indigo-600"/> Lesson conversation</div>
              <div className="flex items-center gap-2 text-xs text-slate-500"><Languages size={14}/> Explanations in {currentUser.explanationLanguage}</div>
            </div>

            <div className="flex-1 min-h-[250px] max-h-[420px] overflow-y-auto p-5 space-y-4">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-sm ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-md' : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-md'}`}>
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>
                    <div className={`flex items-center justify-between gap-4 mt-2 text-[10px] ${msg.sender === 'user' ? 'text-indigo-100' : 'text-slate-400'}`}>
                      <span>{msg.timestamp}</span>
                      {msg.sender === 'teacher' && <button onClick={() => speakText(msg.text)} className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"><Volume2 size={13}/> Listen</button>}
                    </div>
                  </div>
                </div>
              ))}
              {loading && <div className="flex items-center gap-2 text-sm text-slate-500"><RefreshCw size={15} className="animate-spin text-indigo-600"/> Your teacher is preparing a reply…</div>}
              <div ref={messagesEndRef}/>
            </div>

            {speechError && <p role="status" className="mx-5 mb-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">{speechError}</p>}
            <form onSubmit={event => { event.preventDefault(); void sendMessage(input); }} className="p-4 border-t border-slate-100">
              <div className="flex gap-2">
                {voiceMode && <button type="button" onClick={listening ? stopListening : startListening} disabled={loading} aria-label={listening ? 'Stop microphone' : 'Start microphone'} className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition ${listening ? 'bg-rose-600 text-white animate-pulse' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'} disabled:opacity-40`}>
                  {listening ? <Square size={18}/> : <Mic size={20}/>}
                </button>}
                <input value={input} onChange={event => setInput(event.target.value)} placeholder={listening ? 'Listening… speak in French' : 'Write or say something in French…'} className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
                <button type="submit" disabled={loading || !input.trim()} className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40"><Send size={18}/></button>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">{voiceMode ? (voiceSupported ? 'Tap the microphone, speak, and your teacher will reply aloud.' : 'Voice input depends on browser support; typing is always available.') : 'Type your answer. Your teacher will explain and correct it.'}</p>
            </form>
          </section>

          <aside className="space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 text-indigo-700 font-bold"><Headphones size={18}/> How your lesson works</div>
              <ol className="mt-4 space-y-4 text-sm text-slate-600">
                <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 grid place-items-center font-bold text-xs shrink-0">1</span><span><strong className="text-slate-800">Speak or type</strong><br/>Practise at your own pace.</span></li>
                <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 grid place-items-center font-bold text-xs shrink-0">2</span><span><strong className="text-slate-800">Get a helpful correction</strong><br/>See a better sentence and a simple explanation.</span></li>
                <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 grid place-items-center font-bold text-xs shrink-0">3</span><span><strong className="text-slate-800">Try again</strong><br/>Build confidence one response at a time.</span></li>
              </ol>
            </div>
            <div className="bg-indigo-950 rounded-3xl p-5 text-white shadow-sm">
              <div className="flex items-center gap-2 text-indigo-200 text-sm font-semibold"><Sparkles size={17}/> Today's encouragement</div>
              <p className="text-xl font-semibold mt-3 leading-snug">“Petit à petit, l’oiseau fait son nid.”</p>
              <p className="text-sm text-indigo-200 mt-2">Little by little, progress adds up.</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 leading-relaxed">
              <strong>Voice note:</strong> Microphone recognition and spoken replies use your browser's built-in speech features. Natural animated lip-sync and a live video avatar require a separate real-time avatar service; they are not represented as active yet.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
