import React, { useEffect, useRef, useState } from 'react';
import { User } from '../../types';
import { askGemini } from '../../utils/geminiClient';
import { Mic, Volume2, Square, Play, Pause, MessageCircle, Languages, Headphones, Send, RefreshCw, BookOpen, ChevronRight } from 'lucide-react';

interface AITeacherViewProps { currentUser: User; }
type RecognitionResult = { transcript: string; isFinal?: boolean };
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
type LessonStep = {
  french: string;
  english: string;
  words: { french: string; english: string }[];
  question: string;
  expectedFrench: string;
  explanation: string;
  feedback?: string;
};

const TEACHER_IMAGE = '/assets/parlez-teacher.jpg';
const TOPICS = [
  'Greetings and introductions', 'At home and with family', 'At school and with friends',
  'Shopping and buying things', 'Food and ordering at a restaurant', 'Travelling and directions',
  'Daily routine', 'At work', 'Health and appointments', 'Making plans and invitations'
];

const parseLesson = (raw: string): LessonStep => {
  const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      const value = JSON.parse(cleaned.slice(start, end + 1));
      if (value.french && value.english && Array.isArray(value.words)) return value as LessonStep;
    } catch { /* show a safe fallback below */ }
  }
  return {
    french: 'Bonjour ! Comment allez-vous aujourd’hui ?',
    english: 'Hello! How are you today?',
    words: [
      { french: 'Bonjour', english: 'Hello / Good morning' },
      { french: 'Comment', english: 'How' },
      { french: 'allez-vous', english: 'are you (formal)' },
      { french: 'aujourd’hui', english: 'today' }
    ],
    question: 'Can you say “Hello! How are you today?” in French?',
    expectedFrench: 'Bonjour ! Comment allez-vous aujourd’hui ?',
    explanation: 'This is a polite way to greet someone and ask how they are.'
  };
};

export const AITeacherView: React.FC<AITeacherViewProps> = ({ currentUser }) => {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [step, setStep] = useState<LessonStep | null>(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [teacherPaused, setTeacherPaused] = useState(false);
  const [teacherSpeaking, setTeacherSpeaking] = useState(false);
  const [teacherEnabled, setTeacherEnabled] = useState(true);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speechError, setSpeechError] = useState('');
  const [stepNumber, setStepNumber] = useState(0);
  const [now, setNow] = useState(Date.now());
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const lastSpokenRef = useRef('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechRequestRef = useRef(0);
  const speechTimerRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    setVoiceSupported(Boolean(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition));
    const loadVoices = () => setAvailableVoices(window.speechSynthesis?.getVoices() || []);
    loadVoices();
    window.speechSynthesis?.addEventListener('voiceschanged', loadVoices);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(timer);
      if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
      speechRequestRef.current += 1;
      window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices);
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [step, feedback]);

  const trialEnd = currentUser.subscription.trialStartedAt + currentUser.subscription.trialDurationMinutes * 60000;
  const remaining = Math.max(0, trialEnd - now);
  const trialClock = `${String(Math.floor(remaining / 3600000)).padStart(2,'0')}:${String(Math.floor((remaining % 3600000) / 60000)).padStart(2,'0')}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2,'0')}`;

  const femaleVoice = (voice: SpeechSynthesisVoice) =>
    /female|woman|julie|amelie|audrey|marie|celine|hortense|denise|zira|samantha|victoria|ava|susan/i.test(voice.name);

  const speakWithVoice = (text: string, language: 'fr' | 'en') => {
    if (!('speechSynthesis' in window)) {
      setSpeechError('Speech playback is not supported by this browser.');
      return;
    }
    const requestId = ++speechRequestRef.current;
    if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setTeacherSpeaking(false);
    setTeacherPaused(false);
    lastSpokenRef.current = text;
    const voices = availableVoices.length ? availableVoices : window.speechSynthesis.getVoices();
    const matching = language === 'fr'
      ? voices.filter(voice => voice.lang.toLowerCase().startsWith('fr'))
      : voices.filter(voice => voice.lang.toLowerCase().startsWith('en'));
    const frenchAccentEnglish = language === 'en'
      ? matching.find(voice => /en[-_]fr/i.test(voice.lang) || /french.*english|english.*french/i.test(voice.name))
      : undefined;
    const selectedVoice = language === 'fr'
      ? (matching.find(femaleVoice) || matching[0])
      : (frenchAccentEnglish || matching.find(femaleVoice) || matching[0]);
    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = language === 'fr' ? 'fr-FR' : 'en-US';
    }
    utterance.rate = language === 'fr' ? 0.82 : 0.9;
    utterance.onstart = () => {
      if (requestId !== speechRequestRef.current) return;
      utteranceRef.current = utterance;
      setTeacherSpeaking(true);
      setTeacherPaused(false);
    };
    utterance.onend = () => {
      if (requestId !== speechRequestRef.current) return;
      utteranceRef.current = null;
      setTeacherSpeaking(false);
      setTeacherPaused(false);
    };
    utterance.onerror = () => {
      if (requestId !== speechRequestRef.current) return;
      utteranceRef.current = null;
      setTeacherSpeaking(false);
      setTeacherPaused(false);
    };
    utteranceRef.current = utterance;
    setTeacherSpeaking(true);
    setTeacherPaused(false);
    // Chrome can ignore a new utterance immediately after cancel(); a short flush avoids that race.
    speechTimerRef.current = window.setTimeout(() => {
      if (requestId !== speechRequestRef.current) return;
      window.speechSynthesis.speak(utterance);
      speechTimerRef.current = null;
    }, 100);
    if (language === 'en' && !frenchAccentEnglish) {
      setSpeechError('Your device does not currently offer a French-accented English voice. I am using its best available English voice for now.');
    } else {
      setSpeechError('');
    }
  };

  const speakFrench = (text: string) => speakWithVoice(text, 'fr');
  const speakEnglish = (text: string) => speakWithVoice(text, 'en');

  const stopTeacher = () => {
    speechRequestRef.current += 1;
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    utteranceRef.current = null;
    window.speechSynthesis?.cancel();
    setTeacherSpeaking(false);
    setTeacherPaused(false);
  };

  const pauseTeacher = () => {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.paused || teacherPaused) {
      window.speechSynthesis.resume();
      setTeacherPaused(false);
      return;
    }
    if (utteranceRef.current || window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.pause();
      setTeacherPaused(true);
    }
  };

  const stopTeacherPlayback = () => {
    stopTeacher();
    setTeacherEnabled(false);
  };

  const startLesson = async (nextTopic = topic) => {
    setLoading(true);
    setSpeechError('');
    setFeedback('');
    setStudentAnswer('');
    setVoiceTranscript(false);
    stopTeacher();
    const systemInstruction = `You are a patient, excellent French teacher for a learner at CEFR ${currentUser.proficiency || 'A1'}. Explain in simple English. Teach in tiny daily-life steps, never overwhelm the learner. Return ONLY valid JSON, no markdown, with this exact shape: {"french":"one natural everyday French sentence","english":"accurate, simple English translation","words":[{"french":"word or short expression in the same order","english":"meaning in this sentence"}],"question":"one simple instruction asking the learner to say the French sentence","expectedFrench":"the complete correct French sentence","explanation":"one short helpful explanation in simple English"}. Use ${nextTopic} as the conversation context. Choose a sentence suitable for ${currentUser.proficiency || 'A1'} and explain every meaningful French word or expression. Do not add extra sentences. `;
    try {
      const raw = await askGemini('Create the first step of today’s practical French speaking lesson. Topic: ' + nextTopic, systemInstruction);
      const lesson = parseLesson(raw);
      setStep(lesson);
      setStepNumber(1);
      if (teacherEnabled) speakFrench(lesson.french);
    } catch (error) {
      setSpeechError(error instanceof Error ? error.message : 'The lesson could not be loaded. Please try again.');
    } finally { setLoading(false); }
  };

  const checkAnswer = async (answer: string) => {
    if (!step || !answer.trim() || loading) return;
    setLoading(true);
    setSpeechError('');
    const systemInstruction = `You are a kind and accurate French speaking coach. The target sentence is: "${step.expectedFrench}". The learner's level is ${currentUser.proficiency || 'A1'}. Evaluate the student's attempt: "${answer}". Respond only in simple English, in 2-4 short sentences. Say whether it is correct or close, show the correct French sentence, and explain only the most important correction. Do not claim to assess accent or pronunciation from a text transcript. End with a short encouragement. `;
    try {
      const result = await askGemini('Student attempt: ' + answer, systemInstruction);
      setFeedback(result);
      speakEnglish(result);
    } catch (error) {
      setSpeechError(error instanceof Error ? error.message : 'I could not check that answer. Please try again.');
    } finally { setLoading(false); }
  };

  const nextStep = async () => {
    setLoading(true);
    setFeedback('');
    setStudentAnswer('');
    setVoiceTranscript(false);
    stopTeacher();
    const systemInstruction = `You are a patient French teacher. Learner level ${currentUser.proficiency || 'A1'}. Explain all meanings in simple English. Return ONLY valid JSON with keys french, english, words (array of french/english pairs), question, expectedFrench, explanation. Create exactly ONE new everyday French sentence for topic "${topic}", slightly building on the previous lesson sentence "${step?.expectedFrench || ''}". Translate into simple English and explain each meaningful word or expression. Ask the learner to say the complete French sentence. No markdown and no extra text.`;
    try {
      const raw = await askGemini('Give me the next small speaking-practice step.', systemInstruction);
      const lesson = parseLesson(raw);
      setStep(lesson);
      setStepNumber(n => n + 1);
      // Moving to the next sentence always starts the teacher automatically.
      setTeacherEnabled(true);
      speakFrench(lesson.french);
    } catch (error) {
      setSpeechError(error instanceof Error ? error.message : 'The next sentence could not be loaded.');
    } finally { setLoading(false); }
  };

  const startListening = () => {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setSpeechError('Microphone input is not available in this browser. Please use Chrome or Edge, or type your answer.');
      return;
    }
    stopTeacher();
    setSpeechError('');
    const recognition = new Recognition();
    recognition.lang = 'fr-FR';
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = event => {
      // Include both confirmed words and the browser's live, in-progress words.
      const transcript = Array.from(event.results)
        .map(result => result[0]?.transcript?.trim() || '')
        .filter(Boolean)
        .join(' ')
        .replace(/\\s+/g, ' ')
        .trim();
      if (transcript) {
        setStudentAnswer(transcript);
        setVoiceTranscript(true);
      }
    };
    recognition.onerror = event => {
      setListening(false);
      setSpeechError(event.error === 'not-allowed'
        ? 'Microphone permission was blocked. Allow microphone access in your browser settings.'
        : 'The microphone stopped or could not hear clearly. You can start it again.');
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); }
    catch { setListening(false); setSpeechError('The microphone could not start. Please try again.'); }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  };

  const submitAnswer = () => {
    stopListening();
    void checkAnswer(studentAnswer);
  };

  return (
    <div className="min-h-full bg-[#f5f7fb] text-slate-800 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-indigo-600">ParlezBien · Personal classroom</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Learn French, one step at a time</h1>
            <p className="text-sm text-slate-500 mt-1">Listen in French. Understand in English. Then speak French yourself.</p>
            {currentUser.role !== 'admin' && currentUser.subscription.trialActive &&
              <p className="text-xs text-amber-700 mt-2">Free trial remaining: <strong className="tabular-nums">{trialClock}</strong></p>}
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.85fr)] gap-5">
          <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[650px]">
            <div className="relative bg-slate-900 min-h-[250px] sm:min-h-[310px] overflow-hidden">
              <img src={TEACHER_IMAGE} alt="Your ParlezBien French teacher" className="absolute inset-0 w-full h-full object-cover object-center" onError={event => { event.currentTarget.style.display = 'none'; }} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/10 to-transparent" />
              <div className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow">Your AI French teacher</div>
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
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><MessageCircle size={16} className="text-indigo-600"/> Daily speaking lesson</div>
              <div className="flex items-center gap-2 text-xs text-slate-500"><Languages size={14}/> English explanations</div>
            </div>

            <div className="p-5 border-b border-slate-100 bg-slate-50">
              <label htmlFor="lesson-topic" className="block text-sm font-semibold text-slate-700 mb-2">What would you like to talk about?</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <select id="lesson-topic" value={topic} onChange={event => setTopic(event.target.value)} className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
                  {TOPICS.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
                <button type="button" onClick={() => void startLesson()} disabled={loading} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                  {loading && !step ? 'Preparing…' : 'Start today’s lesson'}
                </button>
              </div>
            </div>

            <div className="p-5 space-y-5 flex-1">
              {!step && <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50 p-6 text-center">
                <BookOpen size={30} className="mx-auto text-indigo-600 mb-3"/>
                <h3 className="font-bold text-slate-800">Your first French sentence is waiting</h3>
                <p className="text-sm text-slate-600 mt-2">Choose a conversation topic and start. Your teacher will speak one sentence, show its English meaning, explain the words, and then ask you to say it in French.</p>
              </div>}

              {step && <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">Step {stepNumber} · Listen and understand</span>
                  <span className="text-xs text-slate-500">{topic}</span>
                </div>
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">Teacher says in French</div>
                  <p className="text-xl sm:text-2xl font-semibold text-slate-900 leading-relaxed">{step.french}</p>
                  <p className="mt-3 border-t border-indigo-100 pt-3 text-sm sm:text-base text-slate-700"><strong>English translation:</strong> {step.english}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => { setTeacherEnabled(true); speakFrench(step.french); }} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"><Volume2 size={16}/> Repeat French sentence</button>
                    <button type="button" onClick={stopTeacherPlayback} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"><Square size={14}/> Stop teacher</button>
                    <button type="button" onClick={pauseTeacher} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">{teacherPaused ? <Play size={14}/> : <Pause size={14}/>} {teacherPaused ? 'Resume teacher' : 'Pause teacher'}</button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{teacherSpeaking ? (teacherPaused ? 'Teacher is paused.' : 'Teacher is speaking. You can pause or stop at any time.') : 'Teacher audio is stopped. Press Play whenever you want to hear the sentence.'}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <h3 className="font-bold text-slate-800 mb-3">Understand each French word</h3>
                  <div className="divide-y divide-slate-100">
                    {step.words.map((word, index) => <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 py-2.5 text-sm">
                      <span className="flex items-center gap-2 font-semibold text-indigo-700">{word.french}<button type="button" onClick={() => { setTeacherEnabled(true); speakFrench(word.french); }} aria-label={`Hear ${word.french} in French`} title={`Hear ${word.french}`} className="rounded-md p-1 text-indigo-600 hover:bg-indigo-50"><Volume2 size={14}/></button></span><span className="text-slate-600">{word.english}</span>
                    </div>)}
                  </div>
                  <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900"><strong>Teacher’s tip:</strong> {step.explanation}</p>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
                  <h3 className="font-bold text-slate-800">Now it is your turn</h3>
                  <p className="text-sm text-slate-600 mt-1">{step.question}</p>
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <input value={studentAnswer} onChange={event => { setStudentAnswer(event.target.value); setVoiceTranscript(false); }} placeholder="Your French sentence will appear here…" className={`flex-1 min-w-0 rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-300 ${listening ? 'border-yellow-400 bg-yellow-100 ring-2 ring-yellow-200' : voiceTranscript ? 'border-yellow-300 bg-yellow-50' : 'border-slate-200 bg-slate-50'}`}/>
                    {voiceSupported && <button type="button" onClick={listening ? stopListening : startListening} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${listening ? 'bg-rose-600 text-white' : 'bg-white border border-emerald-200 text-emerald-800'}`}>
                      {listening ? <Square size={16}/> : <Mic size={16}/>} {listening ? 'Stop microphone' : 'Start microphone'}
                    </button>}
                    <button type="button" onClick={submitAnswer} disabled={!studentAnswer.trim() || loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"><Send size={16}/> Check my French</button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{listening ? 'Microphone is on. Click Stop microphone when you have finished speaking.' : 'The microphone is off. Click Start microphone, speak in French, and your words should appear in the yellow box as the browser recognises them. Click Stop when finished.'}</p>
                  {feedback && <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap"><strong className="block text-emerald-800 mb-1">Teacher’s feedback</strong>{feedback}<button type="button" onClick={() => speakEnglish(feedback)} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"><Volume2 size={14}/> Hear explanation again</button></div>}
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={() => void nextStep()} disabled={loading || !feedback} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">
                    {loading ? <RefreshCw size={16} className="animate-spin"/> : null} Next sentence <ChevronRight size={16}/>
                  </button>
                </div>
              </>}
              {speechError && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{speechError}</p>}
              <div ref={messagesEndRef}/>
            </div>
          </section>

          <aside className="space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 text-indigo-700 font-bold"><Headphones size={18}/> Your voice controls</div>
              <p className="text-sm text-slate-600 mt-2">A gentle female-style voice is selected when your device provides one. French sentences use a French voice; corrections are spoken in English, using a French-accented English voice if installed. You control playback.</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3">
                  <strong className="text-slate-800">AI teacher voice</strong><p className="text-xs text-slate-500 mt-1">French lesson: French voice · Mistake explanations: English voice with French accent when available.</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button type="button" onClick={() => { setTeacherEnabled(true); if (step) speakFrench(step.french); }} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"><Play size={13} className="inline mr-1"/> Start teacher</button>
                    <button type="button" onClick={pauseTeacher} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold hover:bg-slate-100"><Pause size={13} className="inline mr-1"/> Pause / resume</button>
                    <button type="button" onClick={stopTeacherPlayback} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"><Square size={12} className="inline mr-1"/> Stop teacher</button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{teacherEnabled ? 'Teacher voice is enabled; it speaks when you start a lesson or play a sentence.' : 'Teacher voice is stopped. Click Start teacher whenever you want audio again.'}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <strong className="text-slate-800">Student microphone</strong>
                  <p className="text-xs text-slate-500 mt-1">{listening ? 'Microphone is currently listening.' : 'Microphone is off.'}</p>
                  <button type="button" onClick={listening ? stopListening : startListening} disabled={!step || !voiceSupported} className={`mt-2 rounded-lg px-3 py-2 text-xs font-semibold ${listening ? 'bg-rose-600 text-white' : 'bg-white border border-slate-300 text-slate-700'} disabled:opacity-40`}>
                    {listening ? 'Stop microphone' : 'Start microphone'}
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 text-indigo-700 font-bold"><BookOpen size={18}/> Our learning method</div>
              <ol className="mt-4 space-y-3 text-sm text-slate-600">
                <li><strong className="text-slate-800">1. Listen</strong><br/>Hear one everyday French sentence.</li>
                <li><strong className="text-slate-800">2. Understand</strong><br/>Read the English translation and each word’s meaning.</li>
                <li><strong className="text-slate-800">3. Speak</strong><br/>Say the sentence in French using your microphone.</li>
                <li><strong className="text-slate-800">4. Improve</strong><br/>Get a correction before moving to the next sentence.</li>
              </ol>
            </div>
            <div className="bg-indigo-950 rounded-3xl p-5 text-white shadow-sm">
              <div className="flex items-center gap-2 text-indigo-200 text-sm font-semibold"><Languages size={17}/> Small steps every day</div>
              <p className="text-xl font-semibold mt-3 leading-snug">“Petit à petit, l’oiseau fait son nid.”</p>
              <p className="text-sm text-indigo-200 mt-2">Little by little, progress adds up.</p>
            </div>
            {!voiceSupported && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">Your browser does not provide speech recognition here. You can still type your French answer. Try the latest Chrome or Edge for microphone practice.</div>}
          </aside>
        </div>
      </div>
    </div>
  );
};
