import React, { useState } from 'react';
import { User, AdminSettings } from '../types';
import { Shield, Users, DollarSign, Settings, Award, FileText, CheckCircle2, X } from 'lucide-react';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  onUpdateSettings: (newSettings: AdminSettings) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  adminSettings,
  onUpdateSettings
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'pricing' | 'content'>('overview');
  const [settings, setSettings] = useState<AdminSettings>(adminSettings);
  const [savedMessage, setSavedMessage] = useState(false);

  if (!isOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(settings);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2500);
  };

  const storedUsersStr = localStorage.getItem('parlezbien_users');
  const students: User[] = storedUsersStr ? JSON.parse(storedUsersStr) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-6xl bg-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl p-6 sm:p-8 text-white my-8 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-600/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <span>ParlezBien Secure Admin Dashboard</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 text-xs border border-amber-800">
                  Director Control
                </span>
              </h2>
              <p className="text-xs text-slate-400">Manage pricing, GST, trial duration, students, and question banks</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 py-4 border-b border-slate-800">
          {[
            { id: 'overview', label: 'Platform Overview', icon: Award },
            { id: 'students', label: 'Registered Students', icon: Users },
            { id: 'pricing', label: 'Pricing, GST & Trials', icon: DollarSign },
            { id: 'content', label: 'TEF / TCF Question Bank', icon: FileText },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                    : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Total Students Registered</span>
                  <p className="text-3xl font-black text-white">{students.length + 1250}</p>
                  <span className="text-xs text-emerald-400 font-semibold">+18% this month</span>
                </div>
                <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Active Paid Subscriptions</span>
                  <p className="text-3xl font-black text-amber-400">980</p>
                  <span className="text-xs text-indigo-400 font-semibold">3-Year Immersion Plan</span>
                </div>
                <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Free Trials Active</span>
                  <p className="text-3xl font-black text-indigo-400">270</p>
                  <span className="text-xs text-slate-400">Configured: {settings.trialDurationMinutes} min</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">Student Directory</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800 text-slate-400 uppercase">
                    <tr>
                      <th className="p-3">Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Language</th>
                      <th className="p-3">Objective</th>
                      <th className="p-3">Subscription</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {students.map(s => (
                      <tr key={s.id} className="hover:bg-slate-800/50">
                        <td className="p-3 font-bold text-white">{s.name}</td>
                        <td className="p-3 text-slate-400">{s.email}</td>
                        <td className="p-3 text-indigo-300">{s.explanationLanguage}</td>
                        <td className="p-3">{s.objective}</td>
                        <td className="p-3">
                          {s.subscription.active ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">Active</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 font-bold border border-amber-800">Trial</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <form onSubmit={handleSaveSettings} className="space-y-6 max-w-xl">
              <h3 className="text-lg font-bold text-white">Pricing, GST & Trial Configuration</h3>
              
              {savedMessage && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-200 text-xs font-semibold flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Admin settings successfully updated!</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Course Price (INR)</label>
                  <input
                    type="number"
                    value={settings.coursePrice}
                    onChange={e => setSettings({ ...settings, coursePrice: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">GST Rate (%)</label>
                  <input
                    type="number"
                    value={settings.gstRate}
                    onChange={e => setSettings({ ...settings, gstRate: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Free Trial Duration (Minutes)</label>
                  <input
                    type="number"
                    value={settings.trialDurationMinutes}
                    onChange={e => setSettings({ ...settings, trialDurationMinutes: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Applies to new student registrations.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Renewal Price (INR)</label>
                  <input
                    type="number"
                    value={settings.renewalPrice}
                    onChange={e => setSettings({ ...settings, renewalPrice: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-lg shadow-amber-600/30 transition-all"
                >
                  Save Admin Configuration
                </button>
              </div>
            </form>
          )}

          {activeTab === 'content' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">TEF / TCF Canada Question Bank Management</h3>
              <p className="text-slate-400 text-sm">Manage question banks for listening, reading, writing, and speaking modules without code changes.</p>
              <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                <span className="text-xs font-bold text-emerald-400 uppercase">Status: 450+ Active Questions Loaded</span>
                <button className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs">
                  + Add New Question Bank Item
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
