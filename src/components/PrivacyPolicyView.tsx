import React from 'react';
import { ShieldCheck, Mail, ArrowLeft, Globe } from 'lucide-react';
import { ExplanationLanguage } from '../types';

interface PrivacyPolicyViewProps {
  onBackToHome: () => void;
  currentLang: ExplanationLanguage;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ onBackToHome, currentLang }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-600 selection:text-white">
      
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-slate-900 border-b border-indigo-900/50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onBackToHome}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-red-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <span className="text-white font-black text-xl tracking-tighter">PB</span>
          </div>
          <div>
            <span className="text-xl font-bold text-white tracking-tight">ParlezBien</span>
            <span className="block text-[10px] text-indigo-300 font-medium">Official Legal Documentation</span>
          </div>
        </div>

        <button
          onClick={onBackToHome}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        
        <div className="space-y-4 border-b border-slate-800 pb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 text-xs font-semibold border border-indigo-800">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Official Privacy Policy</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            PRIVACY POLICY
          </h1>
          <p className="text-sm text-indigo-300 font-medium">
            For Parlez Bien (https://www.parlezbien.com) • Effective Date: December 9, 2026 | Last Updated: December 9, 2026
          </p>
        </div>

        <div className="space-y-8 text-sm text-slate-300 leading-relaxed font-normal">
          
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">1. Introduction and Scope</h2>
            <p>
              Welcome to Parlez Bien (the "Service", "Platform", or "Web App"). We respect your privacy and are committed to protecting the personal information you share with us when accessing or using our website at <span className="text-indigo-300 font-medium">https://www.parlezbien.com</span> and any related services, APIs, or tools.
            </p>
            <p>
              This Privacy Policy explains what information we collect, how we use and safeguard it, with whom we may share it, and what rights and choices you have regarding your personal data. By creating an account, accessing, or using the Service, you acknowledge that you have read and understood this Privacy Policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">2. Information We Collect</h2>
            <p>Depending on how you interact with our Web App, we may collect the following categories of information:</p>
            
            <div className="space-y-4 pl-4 border-l-2 border-indigo-500/30">
              <div>
                <h3 className="font-bold text-white mb-1">2.1 Information You Provide Directly</h3>
                <ul className="list-disc list-inside space-y-1.5 text-slate-400">
                  <li><strong className="text-slate-200">Account & Profile Information:</strong> Name, email address, username, password (stored in hashed/encrypted form), phone number, profile photo, and organization details.</li>
                  <li><strong className="text-slate-200">Billing & Transaction Data:</strong> Billing address, tax identification numbers (GSTIN/VAT ID), subscription plan details, and transaction references processed via PCI-DSS compliant gateways (Stripe, Razorpay, UPI, Net Banking, Cards). Card credentials are never stored on our servers.</li>
                  <li><strong className="text-slate-200">User Content & Inputs:</strong> Files, documents, text, prompts, voice recordings, transcripts, and messages generated while using the Web App.</li>
                  <li><strong className="text-slate-200">Communications & Support:</strong> Records of correspondence when you contact customer support or submit feedback.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-white mb-1">2.2 Information Collected Automatically</h3>
                <ul className="list-disc list-inside space-y-1.5 text-slate-400">
                  <li><strong className="text-slate-200">Device & Connection Data:</strong> IP address, browser type, operating system, and language preferences.</li>
                  <li><strong className="text-slate-200">Usage & Telemetry Logs:</strong> Pages accessed, timestamps, session duration, and error diagnostics.</li>
                  <li><strong className="text-slate-200">Cookies & Similar Technologies:</strong> Session tokens and authentication cookies.</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-1.5 text-slate-400">
              <li><strong className="text-slate-200">Service Delivery & Account Management:</strong> Authenticate accounts, provide core features, and process subscriptions.</li>
              <li><strong className="text-slate-200">Product Improvement & Analytics:</strong> Monitor usage trends and optimize user experience.</li>
              <li><strong className="text-slate-200">Customer Support & Communications:</strong> Respond to inquiries and send transactional notifications.</li>
              <li><strong className="text-slate-200">Security & Fraud Prevention:</strong> Detect and prevent unauthorized access.</li>
              <li><strong className="text-slate-200">Legal Compliance:</strong> Comply with applicable laws and tax regulations.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">4. Legal Bases for Processing (GDPR / DPDP)</h2>
            <p>
              We process data based on Performance of a Contract, Consent, Legitimate Interests, and Legal Obligations where required under applicable laws such as India's Digital Personal Data Protection Act (DPDP) and EU GDPR.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">5. How We Share and Disclose Information</h2>
            <p>
              We do not sell, rent, or trade your personal information. We share information only with trusted infrastructure providers (AWS, Cloudflare, Google Cloud), secure payment processors (Stripe, Razorpay, PayPal), and analytics tools under strict confidentiality agreements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">6. Data Retention and Security</h2>
            <p>
              We implement industry-standard technical and organizational safeguards (HTTPS/TLS encryption, role-based access controls). When you delete your account, personal data is deleted or anonymized within 60 days except where retention is legally required.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">7. Your Privacy Rights and Choices</h2>
            <p>
              You have rights to Access, Portability, Correction, Deletion, and Withdrawal of Consent. To exercise your rights, contact our Grievance Officer at <strong className="text-indigo-300">tmkrealty@gmail.com</strong>.
            </p>
          </section>

          <section className="space-y-3 pt-6 border-t border-slate-800">
            <h2 className="text-lg font-bold text-white border-l-4 border-indigo-500 pl-3">8. Contact Us & Grievance Officer</h2>
            <p>If you have any questions or requests regarding this Privacy Policy, please contact us:</p>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center space-x-2 text-indigo-300 font-bold">
                <Mail className="w-4 h-4" />
                <span>Email: tmkrealty@gmail.com</span>
              </div>
              <p className="text-xs text-slate-400">Website: https://www.parlezbien.com • Confidential & Proprietary</p>
            </div>
          </section>

        </div>

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-8 text-center text-xs text-slate-500">
        <p>© 2026 ParlezBien.com. All rights reserved. Registered trademark.</p>
      </footer>

    </div>
  );
};
