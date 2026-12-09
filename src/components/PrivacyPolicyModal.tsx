import React from 'react';
import { X, ShieldCheck, Mail } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-indigo-500/40 rounded-3xl shadow-2xl p-6 sm:p-10 text-white my-8 max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">Privacy Policy</h2>
              <p className="text-xs text-indigo-300">Parlez Bien (https://www.parlezbien.com) • Effective Date: December 9, 2026</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6 text-sm text-slate-300 leading-relaxed pr-2">
          
          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">1. Introduction and Scope</h3>
            <p>
              Welcome to Parlez Bien (the "Service", "Platform", or "Web App"). We respect your privacy and are committed to protecting the personal information you share with us when accessing or using our website at https://www.parlezbien.com and any related services, APIs, or tools.
            </p>
            <p>
              This Privacy Policy explains what information we collect, how we use and safeguard it, with whom we may share it, and what rights and choices you have regarding your personal data. By creating an account, accessing, or using the Service, you acknowledge that you have read and understood this Privacy Policy.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">2. Information We Collect</h3>
            <p>Depending on how you interact with our Web App, we may collect the following categories of information:</p>
            
            <div className="space-y-2 pl-4 border-l-2 border-indigo-500/30">
              <p><strong className="text-white">2.1 Information You Provide Directly:</strong></p>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                <li><strong className="text-slate-300">Account & Profile Information:</strong> Name, email address, username, password (stored in hashed/encrypted form), phone number, profile photo, and organization details.</li>
                <li><strong className="text-slate-300">Billing & Transaction Data:</strong> Billing address, tax identification numbers (GSTIN/VAT ID), subscription plan details, and transaction references processed via PCI-DSS compliant gateways (Stripe, Razorpay, UPI, Net Banking, Cards). Card credentials are never stored on our servers.</li>
                <li><strong className="text-slate-300">User Content & Inputs:</strong> Files, documents, text, prompts, voice recordings, transcripts, and messages generated while using the Web App.</li>
                <li><strong className="text-slate-300">Communications & Support:</strong> Records of correspondence when you contact support or submit feedback.</li>
              </ul>

              <p className="pt-2"><strong className="text-white">2.2 Information Collected Automatically:</strong></p>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                <li><strong className="text-slate-300">Device & Connection Data:</strong> IP address, browser type, operating system, and language preferences.</li>
                <li><strong className="text-slate-300">Usage & Telemetry Logs:</strong> Pages accessed, timestamps, session duration, and error diagnostics.</li>
                <li><strong className="text-slate-300">Cookies & Similar Technologies:</strong> Session tokens and authentication cookies.</li>
              </ul>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">3. How We Use Your Information</h3>
            <ul className="list-disc list-inside space-y-1 text-slate-400">
              <li><strong className="text-slate-300">Service Delivery & Account Management:</strong> Authenticate accounts, provide core features, and process subscriptions.</li>
              <li><strong className="text-slate-300">Product Improvement & Analytics:</strong> Monitor usage trends and optimize user experience.</li>
              <li><strong className="text-slate-300">Customer Support & Communications:</strong> Respond to inquiries and send transactional notifications.</li>
              <li><strong className="text-slate-300">Security & Fraud Prevention:</strong> Detect and prevent unauthorized access.</li>
              <li><strong className="text-slate-300">Legal Compliance:</strong> Comply with applicable laws and tax regulations.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">4. Legal Bases for Processing (GDPR / DPDP)</h3>
            <p>We process data based on Performance of a Contract, Consent, Legitimate Interests, and Legal Obligations where required under applicable laws such as India's Digital Personal Data Protection Act (DPDP) and EU GDPR.</p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">5. How We Share and Disclose Information</h3>
            <p>We do not sell, rent, or trade your personal information. We share information only with trusted infrastructure providers (AWS, Cloudflare, Google Cloud), secure payment processors (Stripe, Razorpay, PayPal), and analytics tools under strict confidentiality agreements.</p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">6. Data Retention and Security</h3>
            <p>We implement industry-standard technical and organizational safeguards (HTTPS/TLS encryption, role-based access controls). When you delete your account, personal data is deleted or anonymized within 60 days except where retention is legally required.</p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">7. Your Privacy Rights and Choices</h3>
            <p>You have rights to Access, Portability, Correction, Deletion, and Withdrawal of Consent. To exercise your rights, contact our Grievance Officer at <strong className="text-indigo-300">tmkrealty@gmail.com</strong>.</p>
          </section>

          <section className="space-y-2 pt-4 border-t border-slate-800">
            <h3 className="text-base font-bold text-white">8. Contact Us & Grievance Officer</h3>
            <div className="flex items-center space-x-2 text-indigo-300 font-semibold">
              <Mail className="w-4 h-4" />
              <span>Email: tmkrealty@gmail.com</span>
            </div>
            <p className="text-xs text-slate-500">Website: https://www.parlezbien.com • Confidential & Proprietary</p>
          </section>

        </div>

      </div>
    </div>
  );
};
