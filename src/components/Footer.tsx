import React from 'react';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacy }) => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-red-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <span className="text-white font-black text-xl tracking-tighter">PB</span>
              </div>
              <span className="text-xl font-bold text-white tracking-tight">ParlezBien</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Comprehensive French language learning and examination preparation platform for TEF Canada, TCF Canada, and professional fluency. Designed for ambitious learners worldwide.
            </p>
            <div className="flex items-center space-x-2 text-xs text-indigo-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Secure Encrypted Platform & Verifiable Curriculum</span>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Exam Preparation</h3>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#tef" className="hover:text-indigo-400 transition-colors">TEF Canada Listening & Reading</a></li>
              <li><a href="#tef" className="hover:text-indigo-400 transition-colors">TEF Canada Expression Écrite</a></li>
              <li><a href="#tef" className="hover:text-indigo-400 transition-colors">TEF Canada Expression Orale</a></li>
              <li><a href="#tcf" className="hover:text-indigo-400 transition-colors">TCF Canada Full Mock Tests</a></li>
              <li><a href="#ai" className="hover:text-indigo-400 transition-colors">AI French Teacher Coaching</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">6 Explanation Languages</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-slate-300">• English</span>
              <span className="text-slate-300">• Hindi (हिंदी)</span>
              <span className="text-slate-300">• Gujarati (ગુજરાતી)</span>
              <span className="text-slate-300">• Marathi (मराठी)</span>
              <span className="text-slate-300">• Tamil (தமிழ்)</span>
              <span className="text-slate-300">• Kannada (ಕನ್ನಡ)</span>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Contact & Support</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span>support@parlezbien.com</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span>+91 (0) 11 4900 8800</span>
              </li>
              <li className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <span>Connaught Place, New Delhi 110001, India / Montréal, QC, Canada</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ParlezBien.com. All rights reserved. Registered trademark.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <button 
              onClick={onOpenPrivacy}
              className="hover:text-slate-400 transition-colors text-left"
            >
              Privacy Policy
            </button>
            <a href="#terms" className="hover:text-slate-400 transition-colors">Terms & Conditions</a>
            <a href="#refund" className="hover:text-slate-400 transition-colors">Refund & Access Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
