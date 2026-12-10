import React, { useState } from 'react';
import { User, AdminSettings } from '../types';
import { X, ShieldCheck, CheckCircle2, CreditCard, Lock, Sparkles } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  currentUser: User | null;
  adminSettings: AdminSettings;
  onClose: () => void;
  onPaymentSuccess: () => void;
  onOpenAuth: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  currentUser,
  adminSettings,
  onClose,
  onPaymentSuccess,
  onOpenAuth
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const basePrice = adminSettings.coursePrice;
  const gstAmount = Math.round(basePrice * (adminSettings.gstRate / 100));
  const totalPrice = basePrice + gstAmount;
  const intervalUnit = adminSettings.billingIntervalUnit || 'year';
  const intervalCount = Math.max(1, Number(adminSettings.billingIntervalCount || 1));
  const customDays = Math.max(1, Number(adminSettings.billingCustomDays || 30));
  const periodLabel = intervalUnit === 'custom'
    ? `${customDays} days`
    : `${intervalCount > 1 ? intervalCount + ' ' : ''}${intervalUnit}${intervalCount > 1 ? 's' : ''}`;
  const addSubscriptionTime = (from: Date) => {
    const expiry = new Date(from);
    if (intervalUnit === 'hour') expiry.setHours(expiry.getHours() + intervalCount);
    else if (intervalUnit === 'day') expiry.setDate(expiry.getDate() + intervalCount);
    else if (intervalUnit === 'week') expiry.setDate(expiry.getDate() + intervalCount * 7);
    else if (intervalUnit === 'month' || intervalUnit === 'quarter' || intervalUnit === 'year') {
      const months = intervalUnit === 'month' ? intervalCount : intervalUnit === 'quarter' ? intervalCount * 3 : intervalCount * 12;
      const originalDay = expiry.getDate();
      expiry.setDate(1);
      expiry.setMonth(expiry.getMonth() + months);
      const lastDay = new Date(expiry.getFullYear(), expiry.getMonth() + 1, 0).getDate();
      expiry.setDate(Math.min(originalDay, lastDay));
    } else expiry.setDate(expiry.getDate() + customDays);
    return expiry;
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onClose();
      onOpenAuth();
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);

      // Update user subscription in localStorage & state
      const updatedUser: User = {
        ...currentUser,
        subscription: {
          active: true,
          expiryDate: addSubscriptionTime(new Date()).toISOString(),
          plan: `Unlimited Practice — ${periodLabel}`,
          trialActive: false,
          trialStartedAt: currentUser.subscription.trialStartedAt,
          trialDurationMinutes: currentUser.subscription.trialDurationMinutes,
          paymentRef: 'PAY_IN_' + Math.floor(100000000 + Math.random() * 900000000)
        }
      };

      // Update users list in localStorage
      const usersStr = localStorage.getItem('parlezbien_users');
      if (usersStr) {
        const users: User[] = JSON.parse(usersStr);
        const idx = users.findIndex(u => u.id === currentUser.id);
        if (idx >= 0) {
          users[idx] = updatedUser;
          localStorage.setItem('parlezbien_users', JSON.stringify(users));
        }
      }

      localStorage.setItem('parlezbien_current_user', JSON.stringify(updatedUser));

      setTimeout(() => {
        onPaymentSuccess();
        setSuccess(false);
        onClose();
      }, 2000);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-indigo-900/80 rounded-3xl shadow-2xl p-6 sm:p-8 text-white my-8">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!success ? (
          <div>
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-red-600 mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/25 mb-3">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Secure Checkout</h2>
              <p className="text-xs text-indigo-300 mt-1">Unlimited Practice with your personal AI French teacher</p>
            </div>

            {/* Price breakdown */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 mb-6 space-y-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Unlimited Practice ({periodLabel})</span>
                <span>₹{basePrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>GST ({adminSettings.gstRate}%)</span>
                <span>₹{gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-slate-700 flex justify-between font-bold text-white text-base">
                <span>Total Amount Payable</span>
                <span className="text-indigo-400">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Payment methods */}
            <form onSubmit={handlePay} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Select Payment Method</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'upi', label: 'UPI / QR' },
                    { id: 'card', label: 'Credit/Debit' },
                    { id: 'netbanking', label: 'Net Banking' },
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMethod(m.id as any)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        selectedMethod === m.id
                          ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-600/20'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {selectedMethod === 'upi' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">UPI ID / VPA</label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={e => setUpiId(e.target.value)}
                    placeholder="username@okhdfcbank / paytm"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {selectedMethod === 'card' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4532 •••• •••• 8920"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="MM / YY"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <input
                      type="password"
                      required
                      placeholder="CVV"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {selectedMethod === 'netbanking' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Select Bank</label>
                  <select className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500">
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>State Bank of India (SBI)</option>
                    <option>Axis Bank</option>
                    <option>Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}

              <div className="flex items-center space-x-2 text-xs text-slate-400 py-1">
                <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>256-bit SSL Bank-Grade Secure Payment Gateway</span>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-red-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {processing ? (
                  <span>Processing Secure Payment...</span>
                ) : (
                  <span>Pay ₹{totalPrice.toLocaleString('en-IN')} & Unlock Access</span>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-white">Payment Successful!</h3>
            <p className="text-slate-300 text-sm max-w-sm mx-auto">
              Your Unlimited Practice subscription has been activated for ${periodLabel}. Enjoy unlimited learning!
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
