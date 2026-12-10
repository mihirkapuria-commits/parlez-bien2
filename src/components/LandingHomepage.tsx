import React from 'react';
import { Sparkles, Mic, BookOpen, PenTool, Headphones, Award, Globe, CheckCircle2, ShieldCheck, ArrowRight, Play, Star } from 'lucide-react';
import { ExplanationLanguage, AdminSettings } from '../types';

interface LandingHomepageProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenCheckout: () => void;
  currentLang: ExplanationLanguage;
  adminSettings: AdminSettings;
}

export const LandingHomepage: React.FC<LandingHomepageProps> = ({
  onOpenAuth,
  onOpenCheckout,
  currentLang,
  adminSettings
}) => {
  const intervalUnit = adminSettings.billingIntervalUnit || 'year';
  const intervalCount = Math.max(1, Number(adminSettings.billingIntervalCount || 1));
  const customDays = Math.max(1, Number(adminSettings.billingCustomDays || 30));
  const periodLabel = intervalUnit === 'custom'
    ? `${customDays} days`
    : `${intervalCount > 1 ? intervalCount + ' ' : ''}${intervalUnit}${intervalCount > 1 ? 's' : ''}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-600 selection:text-white">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-20 pb-28 lg:pt-32 lg:pb-36 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/30 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 text-xs sm:text-sm font-semibold tracking-wide">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Designed for TEF Canada, TCF Canada & Professional Immersion</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              Your Personal French Learning Journey Starts Here.
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto font-normal">
              Master French with an advanced AI personal teacher supporting <span className="text-indigo-400 font-semibold">English, Hindi, Gujarati, Marathi, Tamil, and Kannada</span>. Complete reading, writing, listening, and speaking modules tailored for Canadian immigration.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => onOpenAuth('register')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center space-x-3"
              >
                <span>Start Free Learning</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={onOpenCheckout}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-base border border-slate-700 hover:border-indigo-500/50 transition-all flex items-center justify-center space-x-2"
              >
                <span>Unlimited Practice (₹{adminSettings.coursePrice.toLocaleString('en-IN')} / {periodLabel})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 pt-6 text-xs text-slate-400 font-medium">
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Access for {periodLabel}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>AI Voice & Pronunciation Coach</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>6 Indian Explanation Languages</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SIX EXPLANATION LANGUAGES SECTION */}
      <section className="py-20 bg-slate-900/55 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Learn French Explained in Your Mother Tongue
            </h2>
            <p className="text-slate-400 text-base">
              Grammar rules, vocabulary nuances, and corrections explained seamlessly in 6 regional languages.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { lang: 'English', native: 'English', desc: 'Global Standard' },
              { lang: 'Hindi', native: 'हिन्दी', desc: 'राष्ट्रीय भाषा' },
              { lang: 'Gujarati', native: 'ગુજરાતી', desc: 'માtૃભાષા' },
              { lang: 'Marathi', native: 'मराठी', desc: 'माmyभाषा' },
              { lang: 'Tamil', native: 'தமிழ்', desc: 'தாய்மொழி' },
              { lang: 'Kannada', native: 'ಕನ್ನಡ', desc: 'ಮಾತೃಭಾಷೆ' },
            ].map(item => (
              <div key={item.lang} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center hover:border-indigo-500/50 transition-all group">
                <Globe className="w-8 h-8 text-indigo-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="text-lg font-bold text-white">{item.native}</h3>
                <p className="text-xs text-indigo-300 mt-1">{item.lang}</p>
                <span className="inline-block mt-3 px-2 py-0.5 text-[10px] font-semibold bg-slate-800 text-slate-400 rounded-md">
                  {item.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORE MODULES OVERVIEW */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              A Complete 360° French Learning & Exam Suite
            </h2>
            <p className="text-slate-400 text-base">
              Everything required to go from absolute beginner to Canadian immigration C1/B2 proficiency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Personal AI French Teacher</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Chat or speak with an AI teacher that adapts to your proficiency. Get instant grammar corrections and vocabulary examples explained in your language.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Pronunciation & Reading Coach</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Read aloud with synchronized word highlighting (green for spoken, blue for current). Real-time evaluation of fluency, speed, and intonation.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-600/20 text-red-400 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">TEF & TCF Canada Prep</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Separate dedicated modules for TEF and TCF examination structures. Timed practice tests for Compréhension Écrite, Orale, and Expression Écrite, Orale.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                <PenTool className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Writing & Grammar Coach</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Write emails, essays, and letters. The AI analyzes sentence structure, flags spelling errors, and suggests advanced vocabulary for higher exam bands.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-600/20 text-amber-400 flex items-center justify-center">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Listening & Audio Practice</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Authentic French and Quebecois audio exercises with comprehension questions, transcripts, and detailed explanations.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">History, Culture & Media</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Explore French literature, newspapers (Le Devoir), cinema, and discover the history of France and the Francophonie in Canada.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section className="py-24 bg-slate-900/50 border-t border-slate-800" id="pricing">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Simple, Transparent Pricing
            </h2>
            <p className="text-slate-400 text-base">
              Get unlimited practice with your personal AI teacher for the subscription period.
            </p>
          </div>

          <div className="max-w-lg mx-auto bg-slate-900 border-2 border-indigo-500/50 rounded-3xl shadow-2xl p-8 sm:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gradient-to-l from-indigo-600 to-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-bl-2xl">
              UNLIMITED PRACTICE
            </div>

            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">AI French Teacher Subscription</span>
                <h3 className="text-3xl font-black text-white mt-1">Unlimited Practice</h3>
                <p className="text-slate-400 text-sm mt-2">Designed for Indian professionals targeting TEF/TCF Canada immigration.</p>
              </div>

              <div className="py-4 border-y border-slate-800 flex items-baseline space-x-2">
                <span className="text-4xl sm:text-5xl font-black text-white">₹{adminSettings.coursePrice.toLocaleString('en-IN')}</span>
                <span className="text-slate-400 text-sm">/ {periodLabel} + GST ({adminSettings.gstRate}%)</span>
              </div>

              <ul className="space-y-3.5 text-sm text-slate-300">
                <li className="flex items-center space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Access for {periodLabel}</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Unlimited AI French Teacher & Voice Practice</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>All TEF & TCF Canada Mock Exams</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Support in 6 Indian Explanation Languages</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Dedicated Writing & Pronunciation Coach</span>
                </li>
              </ul>

              <button
                onClick={onOpenCheckout}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-red-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 transition-all text-center"
              >
                Enroll Now (Secure Payment)
              </button>

              <p className="text-center text-xs text-slate-500">
                Includes 5-minute free trial upon registration. No credit card required for trial.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-extrabold tracking-tight">Frequently Asked Questions</h2>
            <p className="text-slate-400 text-sm">Everything you need to know about ParlezBien and TEF Canada preparation.</p>
          </div>

          <div className="space-y-6">
            {[
              {
                q: "What is the difference between TEF Canada and TCF Canada?",
                a: "Both are recognized by Immigration, Refugees and Citizenship Canada (IRCC). TEF Canada (Test d'Évaluation du Français) is managed by CCI Paris, while TCF Canada (Test de Connaissance du Français) is managed by France Éducation International. Both test listening, reading, writing, and speaking in separate formats."
              },
              {
                q: "How do the 6 explanation languages work?",
                a: "When you select your preferred language (Hindi, Gujarati, Marathi, Tamil, Kannada, or English), the AI teacher provides grammar rules, vocabulary definitions, and corrections in that language while keeping French as the target language."
              },
              {
                q: "How long is the access valid after purchase?",
                a: `The Unlimited Practice subscription provides access for ${periodLabel}, including the AI teacher, lessons, and available practice modules.`
              },
              {
                q: "Is there a free trial?",
                a: "Yes! Every new registration includes an immediate 5-minute free trial so you can experience the AI teacher and interactive modules before purchasing."
              }
            ].map((faq, i) => (
              <div key={i} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <h3 className="text-lg font-bold text-white">{faq.q}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};
