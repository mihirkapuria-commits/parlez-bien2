import React from 'react';
import { User } from '../../types';
import { BookOpen, Award, Flame, Zap, ArrowRight, Play, Headphones, Mic, PenTool, Bot } from 'lucide-react';

interface MyLearningViewProps { currentUser: User; onNavigateModule: (mod: string) => void; }

const levels = [
  { level: 'A1', title: 'Beginner', detail: 'Introduce yourself, use everyday expressions, ask simple questions.' },
  { level: 'A2', title: 'Elementary', detail: 'Talk about routine activities, family, shopping and familiar topics.' },
  { level: 'B1', title: 'Intermediate', detail: 'Handle travel, work and everyday situations; explain opinions.' },
  { level: 'B2', title: 'Upper intermediate', detail: 'Discuss complex topics with greater fluency and independence.' },
  { level: 'C1', title: 'Advanced', detail: 'Understand demanding texts and express ideas flexibly.' },
  { level: 'C2', title: 'Proficient', detail: 'Understand virtually everything and express precise meaning.' }
];

const skillLinks = [
  { id:'ai_teacher', label:'AI French Teacher', detail:'Ask questions and practise guided conversations.', icon:Bot },
  { id:'listening', label:'Listening', detail:'Build understanding of spoken French.', icon:Headphones },
  { id:'speaking', label:'Speaking', detail:'Practise conversation and pronunciation.', icon:Mic },
  { id:'reading', label:'Reading', detail:'Read French texts and build comprehension.', icon:BookOpen },
  { id:'writing', label:'Writing & Grammar', detail:'Write clearly and improve grammar.', icon:PenTool }
];

export const MyLearningView: React.FC<MyLearningViewProps> = ({ currentUser, onNavigateModule }) => {
  const goal = currentUser.objective === 'tef_canada' ? 'TEF Canada' : currentUser.objective === 'tcf_canada' ? 'TCF Canada' : currentUser.objective === 'conversational' ? 'Conversational French' : 'General French';
  return <div className="p-6 lg:p-10 space-y-8 max-w-7xl mx-auto">
    <section className="p-8 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/50 to-slate-900 border border-indigo-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
      <div><span className="text-xs text-indigo-300 font-semibold">YOUR LEARNING SPACE · {goal}</span><h1 className="text-3xl font-extrabold mt-2">Bonjour, {currentUser.name}!</h1><p className="text-sm text-slate-300 mt-2">Your explanations are set to {currentUser.explanationLanguage}. Start with your current level and practise all four skills.</p></div>
      <div className="rounded-2xl bg-slate-900/80 border border-slate-700 p-4"><p className="text-xs text-slate-400">Starting level</p><p className="text-3xl font-black text-indigo-300">{currentUser.proficiency || 'A1'}</p><p className="text-xs text-slate-400 mt-1">Your current placement</p></div>
    </section>
    <section><div className="flex items-center justify-between mb-4"><div><h2 className="text-xl font-bold">Your French learning pathway</h2><p className="text-sm text-slate-400 mt-1">Progress through the six CEFR levels in order.</p></div><span className="text-xs text-slate-500">A1 → C2</span></div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{levels.map((item,index)=>{const current=item.level===currentUser.proficiency;const Icon=current?Play:BookOpen;return <div key={item.level} className={`p-5 rounded-2xl border ${current?'border-indigo-500 bg-indigo-950/30':'border-slate-800 bg-slate-900'}`}><div className="flex justify-between items-start"><span className="text-2xl font-black text-indigo-300">{item.level}</span>{current&&<span className="text-[10px] uppercase font-bold text-indigo-200 bg-indigo-500/20 px-2 py-1 rounded-full">Your current level</span>}</div><h3 className="font-bold mt-2">{item.title}</h3><p className="text-sm text-slate-400 mt-2 min-h-12">{item.detail}</p><p className="text-xs text-slate-500 mt-3">Stage {index+1} of 6</p></div>})}</div>
    </section>
    <section><h2 className="text-xl font-bold mb-4">Practise your four skills</h2><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{skillLinks.map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>onNavigateModule(item.id)} className="text-left p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/60 transition-colors"><Icon className="text-indigo-300 mb-3"/><h3 className="font-bold">{item.label}</h3><p className="text-sm text-slate-400 mt-1">{item.detail}</p><span className="inline-flex items-center gap-1 text-xs text-indigo-300 font-semibold mt-4">Open practice <ArrowRight size={14}/></span></button>})}</div></section>
    <section className="p-6 rounded-2xl bg-slate-900 border border-slate-800"><h2 className="text-lg font-bold mb-2">Exam preparation</h2><p className="text-sm text-slate-400 mb-4">Choose a dedicated practice route if your goal is a French proficiency examination.</p><div className="flex flex-wrap gap-3"><button onClick={()=>onNavigateModule('tef_prep')} className="px-4 py-3 rounded-xl bg-rose-600/15 border border-rose-500/30 text-rose-200 text-sm font-semibold">TEF Canada preparation</button><button onClick={()=>onNavigateModule('tcf_prep')} className="px-4 py-3 rounded-xl bg-indigo-600/15 border border-indigo-500/30 text-indigo-200 text-sm font-semibold">TCF Canada preparation</button><button onClick={()=>onNavigateModule('mock_exams')} className="px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold">Mock examinations</button></div></section>
  </div>;
};
