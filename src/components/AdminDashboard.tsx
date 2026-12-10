import React, { useEffect, useState } from 'react';
import { Shield, Users, CreditCard, Clock3, RefreshCw, X, BookOpen, Bot, Settings, FileText, Trash2 } from 'lucide-react';
import { User, AdminSettings, BillingIntervalUnit } from '../types';
import { askGemini } from '../utils/geminiClient';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  onUpdateSettings: (newSettings: AdminSettings) => void;
  isPrimaryAdmin: boolean;
}
type Overview = { totalStudents: number; paidStudents: number; activeTrials: number };
type AdminActivity = { id: string; actor_email: string; action: string; target_email: string | null; details: string | null; created_at: number };
type CustomerHistory = { customer: any; history: Array<{id:string;event_type:string;summary:string;metadata:string|null;created_at:number}>; sessions: Array<{created_at:number;expires_at:number}>; note: string };

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ isOpen, onClose, adminSettings, onUpdateSettings, isPrimaryAdmin }) => {
  const [tab, setTab] = useState<'overview'|'students'|'courses'|'ai'|'settings'|'activity'>('overview');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [deletingStudentId, setDeletingStudentId] = useState<string | null>(null);
  const [deletingAllStudents, setDeletingAllStudents] = useState(false);
  const [customerHistory, setCustomerHistory] = useState<CustomerHistory | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [accessBusy, setAccessBusy] = useState<string | null>(null);
  const [bulkAccessBusy, setBulkAccessBusy] = useState(false);
  const [activities, setActivities] = useState<AdminActivity[]>([]);
  const [deletingActivityId, setDeletingActivityId] = useState<string | null>(null);
  const [deletingAllActivities, setDeletingAllActivities] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [secondAdminPassword, setSecondAdminPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [geminiTesting, setGeminiTesting] = useState(false);
  const [geminiTestResult, setGeminiTestResult] = useState('');
  const [trialDurationValue, setTrialDurationValue] = useState('5');
  const [trialDurationUnit, setTrialDurationUnit] = useState<'minutes'|'hours'|'days'>('minutes');
  const [savingTrial, setSavingTrial] = useState(false);
  const [trialMessage, setTrialMessage] = useState('');
  const [coursePriceValue, setCoursePriceValue] = useState(String(adminSettings.coursePrice));
  const [gstRateValue, setGstRateValue] = useState(String(adminSettings.gstRate));
  const [billingIntervalUnit, setBillingIntervalUnit] = useState<BillingIntervalUnit>(adminSettings.billingIntervalUnit);
  const [billingIntervalCountValue, setBillingIntervalCountValue] = useState(String(adminSettings.billingIntervalCount));
  const [billingCustomDaysValue, setBillingCustomDaysValue] = useState(String(adminSettings.billingCustomDays));
  const [savingPricing, setSavingPricing] = useState(false);
  const [pricingMessage, setPricingMessage] = useState('');

  const loadData = async () => {
    setLoading(true); setError('');
    try {
      const [overviewResponse, studentsResponse] = await Promise.all([
        fetch('/api/admin/overview', { credentials: 'include' }),
        fetch('/api/admin/students', { credentials: 'include' })
      ]);
      const overviewData = await overviewResponse.json();
      const studentsData = await studentsResponse.json();
      if (!overviewResponse.ok) throw new Error(overviewData.error || 'Could not load admin overview.');
      if (!studentsResponse.ok) throw new Error(studentsData.error || 'Could not load students.');
      setOverview(overviewData);
      setStudents(studentsData.students || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load administrator data.');
    } finally { setLoading(false); }
  };

  const deleteStudent = async (student: User) => {
    if (!window.confirm(`Permanently delete the student account for ${student.name} (${student.email})? Their login sessions will also be deleted. This cannot be undone.`)) return;
    setDeletingStudentId(student.id); setError('');
    try {
      const response = await fetch('/api/admin/students/delete', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: student.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not delete this student.');
      setStudents(current => current.filter(item => item.id !== student.id));
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete this student.');
    } finally { setDeletingStudentId(null); }
  };

  const deleteAllStudents = async () => {
    if (!window.confirm(`Permanently delete ALL ${students.length} student accounts? All their login sessions will also be deleted. Administrator accounts will not be affected. This cannot be undone.`)) return;
    setDeletingAllStudents(true); setError('');
    try {
      const response = await fetch('/api/admin/students/delete-all', {
        method: 'POST', credentials: 'include'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not delete all students.');
      setStudents([]);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete all students.');
    } finally { setDeletingAllStudents(false); }
  };

  const setStudentAccess = async (student: User, enabled: boolean) => {
    const verb = enabled ? "restore" : "suspend";
    if (!window.confirm(`${enabled ? "Restore" : "Suspend"} access for ${student.name} (${student.email})?${enabled ? "" : " Their active login sessions will be ended."}`)) return;
    setAccessBusy(student.id); setError("");
    try {
      const response = await fetch("/api/admin/students/access", { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id:student.id, enabled}) });
      const data = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(data.error || `Could not ${verb} customer access.`);
      await loadData();
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to change customer access."); }
    finally { setAccessBusy(null); }
  };

  const setAllStudentAccess = async (enabled: boolean) => {
    if (!window.confirm(`${enabled ? "Restore" : "SUSPEND"} access for ALL ${students.length} customers?${enabled ? "" : " All active customer sessions will be ended."}`)) return;
    setBulkAccessBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/students/access-all", { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({enabled}) });
      const data = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(data.error || "Could not update all customer access.");
      await loadData();
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to update customer access."); }
    finally { setBulkAccessBusy(false); }
  };

  const openCustomerHistory = async (student: User) => {
    setHistoryLoading(true); setCustomerHistory(null); setError("");
    try {
      const response = await fetch(`/api/admin/customer-history?id=${encodeURIComponent(student.id)}`, { credentials:"include" });
      const data = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(data.error || "Could not load customer history.");
      setCustomerHistory(data);
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to load customer history."); }
    finally { setHistoryLoading(false); }
  };

  const loadActivity = async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/activity', { credentials: 'include' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not load administrator activity.');
      setActivities(data.activities || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load administrator activity.');
    } finally { setLoading(false); }
  };

  const deleteActivity = async (id: string) => {
    if (!window.confirm('Delete this activity entry? This cannot be undone.')) return;
    setDeletingActivityId(id); setError('');
    try {
      const response = await fetch('/api/admin/activity/delete', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not delete this activity entry.');
      setActivities(current => current.filter(item => item.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete this activity entry.');
    } finally { setDeletingActivityId(null); }
  };

  const deleteAllActivities = async () => {
    if (!window.confirm('Delete ALL administrator activity entries? This cannot be undone.')) return;
    setDeletingAllActivities(true); setError('');
    try {
      const response = await fetch('/api/admin/activity/delete-all', {
        method: 'POST', credentials: 'include'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not clear the activity log.');
      setActivities([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to clear the activity log.');
    } finally { setDeletingAllActivities(false); }
  };

  useEffect(() => {
    if (!isOpen) return;
    loadData();
    fetch('/api/admin/trial-settings', { credentials: 'include' }).then(r => r.json()).then(data => {
      if (!data.durationMinutes) return;
      const mins = Number(data.durationMinutes);
      if (mins % 1440 === 0) { setTrialDurationValue(String(mins / 1440)); setTrialDurationUnit('days'); }
      else if (mins % 60 === 0) { setTrialDurationValue(String(mins / 60)); setTrialDurationUnit('hours'); }
      else { setTrialDurationValue(String(mins)); setTrialDurationUnit('minutes'); }
    }).catch(() => {});
    if (isPrimaryAdmin) {
      fetch('/api/admin/pricing-settings', { credentials: 'include' }).then(async r => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error || 'Could not load pricing settings.');
        setCoursePriceValue(String(data.coursePrice));
        setGstRateValue(String(data.gstRate));
        setBillingIntervalUnit(data.billingIntervalUnit || 'year');
        setBillingIntervalCountValue(String(data.billingIntervalCount || 1));
        setBillingCustomDaysValue(String(data.billingCustomDays || 30));
        onUpdateSettings({
          ...adminSettings,
          coursePrice: Number(data.coursePrice),
          gstRate: Number(data.gstRate),
          renewalPrice: Number(data.coursePrice),
          billingIntervalUnit: data.billingIntervalUnit || 'year',
          billingIntervalCount: Number(data.billingIntervalCount || 1),
          billingCustomDays: Number(data.billingCustomDays || 30)
        });
      }).catch(e => setError(e instanceof Error ? e.message : 'Could not load pricing settings.'));
    }
  }, [isOpen, isPrimaryAdmin]);

  const testGeminiConnection = async () => {
    setGeminiTesting(true);
    setGeminiTestResult('');
    setError('');
    try {
      const result = await askGemini(
        'Reply with exactly: ParlezBien Gemini connection is working.',
        'You are a connection test. Follow the user request exactly and do not add anything else.'
      );
      setGeminiTestResult(result);
    } catch (e) {
      setGeminiTestResult(e instanceof Error ? e.message : 'Gemini connection test failed.');
    } finally {
      setGeminiTesting(false);
    }
  };

  const savePricingSettings = async () => {
    setError(''); setPricingMessage('');
    const coursePrice = Number(coursePriceValue);
    const gstRate = Number(gstRateValue);
    const billingIntervalCount = Number(billingIntervalCountValue);
    const billingCustomDays = Number(billingCustomDaysValue);
    if (!Number.isSafeInteger(coursePrice) || coursePrice < 0 || coursePrice > 10000000 ||
        !Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100 ||
        !Number.isSafeInteger(billingIntervalCount) || billingIntervalCount < 1 || billingIntervalCount > 120 ||
        !Number.isSafeInteger(billingCustomDays) || billingCustomDays < 1 || billingCustomDays > 3650) {
      setError('Enter a valid price, billing period and GST rate.');
      return;
    }
    setSavingPricing(true);
    try {
      const response = await fetch('/api/admin/pricing-settings', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coursePrice, gstRate, billingIntervalUnit, billingIntervalCount, billingCustomDays })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save pricing settings.');
      onUpdateSettings({
        ...adminSettings,
        coursePrice,
        gstRate,
        renewalPrice: coursePrice,
        billingIntervalUnit,
        billingIntervalCount,
        billingCustomDays
      });
      setPricingMessage('Prices saved securely to the database. Students will see the updated prices.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save pricing settings.');
    } finally { setSavingPricing(false); }
  };

  const saveTrialSettings = async () => {
    setError(''); setTrialMessage('');
    const value = Number(trialDurationValue);
    const multiplier = trialDurationUnit === 'days' ? 1440 : trialDurationUnit === 'hours' ? 60 : 1;
    const durationMinutes = value * multiplier;
    if (!Number.isInteger(value) || value < 1 || durationMinutes > 525600) { setError('Enter a whole number from 1 up to 365 days.'); return; }
    setSavingTrial(true);
    try {
      const response = await fetch('/api/admin/trial-settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ durationMinutes }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save trial duration.');
      setTrialMessage('Saved. This duration applies to new trials. Existing active trials keep their original expiry.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save trial duration.'); }
    finally { setSavingTrial(false); }
  };

  const saveSecondAdminPassword = async () => {
    setError(''); setPasswordMessage('');
    if (secondAdminPassword.length < 8) { setError('Please enter a password with at least 8 characters.'); return; }
    setSavingPassword(true);
    try {
      const response = await fetch('/api/admin/second-admin-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: secondAdminPassword })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save the second administrator password.');
      setSecondAdminPassword('');
      setPasswordMessage('Password saved. The second administrator can now sign in using the email address shown above.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save password.');
    } finally { setSavingPassword(false); }
  };


  if (!isOpen) return null;
  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: Shield },
    { id: 'students' as const, label: 'Students', icon: Users },
    { id: 'courses' as const, label: 'Courses & Lessons', icon: BookOpen },
    { id: 'ai' as const, label: 'Gemini AI', icon: Bot },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
    { id: 'activity' as const, label: 'Activity Log', icon: FileText }
  ];
  return <div className="fixed inset-0 z-50 bg-slate-950 text-white overflow-y-auto">
    <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800">
      <div className="flex items-center gap-3"><div className="p-3 rounded-xl bg-amber-500/15 text-amber-300"><Shield/></div><div><h1 className="text-xl font-bold">ParlezBien Admin</h1><p className="text-xs text-slate-400">Platform management</p></div></div>
      <div className="flex gap-2"><button onClick={loadData} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700" title="Refresh"><RefreshCw size={18}/></button><button onClick={onClose} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700" title="Close"><X size={18}/></button></div>
    </header>
    <div className="max-w-7xl mx-auto p-5 lg:p-8">
      <nav className="flex flex-wrap gap-2 mb-7">{tabs.map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>{setTab(item.id); if(item.id==='activity') loadActivity();}} className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold ${tab===item.id?'bg-indigo-600 text-white':'bg-slate-900 text-slate-300 border border-slate-800'}`}><Icon size={16}/>{item.label}</button>})}</nav>
      {error && <div className="mb-5 p-4 rounded-xl border border-amber-700 bg-amber-950/40 text-amber-200 text-sm">{error}</div>}
      {loading && <p className="text-slate-400 text-sm mb-4">Loading live information from the database…</p>}
      {tab==='overview' && <section><h2 className="text-2xl font-bold mb-5">Platform overview</h2><div className="grid sm:grid-cols-3 gap-4">
        {[{label:'Registered students',value:overview?.totalStudents,icon:Users},{label:'Paid subscriptions',value:overview?.paidStudents,icon:CreditCard},{label:'Active free trials',value:overview?.activeTrials,icon:Clock3}].map(card=>{const Icon=card.icon;return <div key={card.label} className="p-6 rounded-2xl bg-slate-900 border border-slate-800"><Icon className="text-indigo-300 mb-4"/><p className="text-sm text-slate-400">{card.label}</p><p className="text-3xl font-bold mt-1">{card.value ?? '—'}</p></div>})}
      </div><p className="text-xs text-slate-500 mt-4">These figures are retrieved from D1. No demonstration figures are used.</p></section>}
      {tab==='students' && <section><div className="flex flex-wrap items-center justify-between gap-3 mb-5"><div><h2 className="text-2xl font-bold">Customer directory</h2><p className="text-sm text-slate-400 mt-1">Suspend or restore access without deleting customer accounts or their history.</p></div><div className="flex flex-wrap gap-2"><button onClick={()=>setAllStudentAccess(false)} disabled={!students.length || bulkAccessBusy} className="px-3 py-2 rounded-lg bg-red-800 hover:bg-red-700 disabled:opacity-50 text-sm">{bulkAccessBusy ? "Updating…" : "Suspend all customers"}</button><button onClick={()=>setAllStudentAccess(true)} disabled={!students.length || bulkAccessBusy} className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-sm">Restore all customers</button><button onClick={deleteAllStudents} disabled={students.length===0 || deletingAllStudents || !!deletingStudentId} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-950 border border-red-800 hover:bg-red-900 disabled:opacity-50 text-sm"><Trash2 size={15}/>{deletingAllStudents ? 'Deleting…' : 'Delete all'}</button></div></div><div className="overflow-x-auto rounded-2xl border border-slate-800"><table className="w-full text-sm text-left"><thead className="bg-slate-900 text-slate-400"><tr>{['Name','Email','Learning goal','Level','Subscription','Access','Customer history','Actions'].map((h,i)=><th key={i} className="p-3">{h}</th>)}</tr></thead><tbody>{students.map(s=><tr key={s.id} className="border-t border-slate-800"><td className="p-3 font-medium">{s.name}</td><td className="p-3 text-slate-300">{s.email}</td><td className="p-3">{s.objective.replace('_',' ').toUpperCase()}</td><td className="p-3">{s.proficiency}</td><td className="p-3">{s.subscription.active?'Paid':s.subscription.trialActive?'Trial':'Expired / free'}</td><td className="p-3">{(s as any).isActive===false?<span className="text-red-300">Suspended</span>:<span className="text-emerald-300">Active</span>}</td><td className="p-3"><button onClick={()=>openCustomerHistory(s)} className="px-3 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-xs">View history</button></td><td className="p-3"><div className="flex gap-2"><button onClick={()=>setStudentAccess(s,(s as any).isActive===false)} disabled={accessBusy===s.id} className="px-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs disabled:opacity-50">{accessBusy===s.id?"Saving…":(s as any).isActive===false?"Restore":"Suspend"}</button><button onClick={()=>deleteStudent(s)} disabled={!!deletingStudentId || deletingAllStudents} className="px-2 py-2 rounded-lg text-red-300 hover:bg-red-950 text-xs"><Trash2 size={14}/></button></div></td></tr>)}</tbody></table>{!loading && students.length===0 && <p className="p-5 text-slate-400">No customer accounts have been registered yet.</p>}</div>{(historyLoading || customerHistory) && <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"><div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5"><div className="flex items-center justify-between mb-4"><h3 className="text-xl font-bold">Complete customer history</h3><button onClick={()=>setCustomerHistory(null)} className="p-2 rounded-lg bg-slate-800"><X size={18}/></button></div>{historyLoading?<p className="text-slate-300">Loading customer history…</p>:customerHistory && <><div className="grid sm:grid-cols-2 gap-3 text-sm mb-5"><p><span className="text-slate-400">Customer:</span> {customerHistory.customer.name}</p><p><span className="text-slate-400">Email:</span> {customerHistory.customer.email}</p><p><span className="text-slate-400">Registered:</span> {new Date(customerHistory.customer.registeredAt).toLocaleString()}</p><p><span className="text-slate-400">Access:</span> {customerHistory.customer.isActive?"Active":"Suspended"}</p><p><span className="text-slate-400">Trial started:</span> {customerHistory.customer.trialStartedAt?new Date(customerHistory.customer.trialStartedAt).toLocaleString():"Not started"}</p><p><span className="text-slate-400">Trial duration:</span> {customerHistory.customer.trialDurationMinutes} minutes</p><p><span className="text-slate-400">Paid until:</span> {customerHistory.customer.paidUntil?new Date(customerHistory.customer.paidUntil).toLocaleString():"No paid expiry recorded"}</p></div><div className="rounded-lg bg-slate-800 p-3 text-xs text-slate-300 mb-4">{customerHistory.note}</div><h4 className="font-semibold mb-2">Account and learning timeline</h4>{customerHistory.history.length?customerHistory.history.map(item=><div key={item.id} className="border-t border-slate-800 py-3"><p className="text-sm font-medium">{item.event_type.replace(/_/g," ")}</p><p className="text-sm text-slate-300">{item.summary}</p><p className="text-xs text-slate-500 mt-1">{new Date(item.created_at).toLocaleString()}</p></div>):<p className="text-sm text-slate-400">No recorded history yet.</p>}<h4 className="font-semibold mt-5 mb-2">Login sessions</h4>{customerHistory.sessions.length?customerHistory.sessions.map((session,i)=><p key={i} className="text-xs text-slate-400 py-1">Login: {new Date(session.created_at).toLocaleString()} · Session expiry: {new Date(session.expires_at).toLocaleString()}</p>):<p className="text-sm text-slate-400">No active login sessions.</p>}</>}</div></div>}</section>}{tab==='courses' && <section><h2 className="text-2xl font-bold mb-3">Course and lesson structure</h2><p className="text-slate-400 mb-5">The student pathway is organised by CEFR level, with a separate exam-preparation route.</p><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{['A1 — Beginner','A2 — Elementary','B1 — Intermediate','B2 — Upper intermediate','C1 — Advanced','C2 — Proficiency','TEF Canada preparation','TCF Canada preparation'].map(x=><div key={x} className="p-4 rounded-xl bg-slate-900 border border-slate-800"><BookOpen className="text-indigo-300 mb-2"/><p className="font-semibold">{x}</p><p className="text-xs text-slate-500 mt-1">Curriculum structure ready for lesson authoring</p></div>)}</div></section>}
      {tab==='ai' && <section><h2 className="text-2xl font-bold mb-3">Gemini AI</h2><p className="text-slate-300">Gemini requests are sent through the secure Cloudflare Worker. The API key is never sent to the browser.</p><p className="text-sm text-slate-400 mt-2">Model: Gemini 2.5 Flash</p><div className="mt-5 flex flex-wrap items-center gap-3"><button onClick={testGeminiConnection} disabled={geminiTesting} className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-sm">{geminiTesting ? 'Testing Gemini…' : 'Test Gemini Connection'}</button>{geminiTestResult && <p className="text-sm text-slate-200">{geminiTestResult}</p>}</div><p className="text-xs text-slate-500 mt-4">If the test reports that Gemini is not configured, add GEMINI_API_KEY under Cloudflare Worker → Settings → Variables and Secrets → Secrets.</p></section>}
      {tab==='activity' && <section><div className="flex flex-wrap items-center justify-between gap-3 mb-5"><div><h2 className="text-2xl font-bold">Administrator activity log</h2><p className="text-sm text-slate-400 mt-1">Login, logout and sensitive administrator actions. Times are shown in your browser's local time.</p></div><div className="flex flex-wrap gap-2"><button onClick={loadActivity} disabled={loading} className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-sm">Refresh log</button><button onClick={deleteAllActivities} disabled={activities.length===0 || deletingAllActivities || !!deletingActivityId} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 disabled:opacity-50 text-sm"><Trash2 size={15}/>{deletingAllActivities ? 'Deleting…' : 'Delete all'}</button></div></div>
        <div className="overflow-x-auto rounded-2xl border border-slate-800"><table className="w-full text-sm text-left"><thead className="bg-slate-900 text-slate-400"><tr>{['Date & time','Administrator','Activity','Related account',''].map((h,i)=><th key={i} className="p-3">{h}</th>)}</tr></thead><tbody>{activities.map(item=><tr key={item.id} className="border-t border-slate-800"><td className="p-3 whitespace-nowrap">{new Date(item.created_at).toLocaleString()}</td><td className="p-3">{item.actor_email}</td><td className="p-3">{item.action.replaceAll('_',' ')}</td><td className="p-3">{item.target_email || '—'}</td><td className="p-3 text-right"><button onClick={()=>deleteActivity(item.id)} disabled={!!deletingActivityId || deletingAllActivities} aria-label="Delete activity entry" title="Delete entry" className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-red-300 hover:bg-red-950 disabled:opacity-50 text-xs"><Trash2 size={14}/>{deletingActivityId===item.id ? 'Deleting…' : 'Delete'}</button></td></tr>)}</tbody></table>{!loading && activities.length===0 && <p className="p-5 text-slate-400">No administrator activity has been recorded yet.</p>}</div>
      </section>}
      {tab==='settings' && <section><h2 className="text-2xl font-bold mb-5">Platform settings</h2>
        {isPrimaryAdmin && <div className="max-w-xl p-5 rounded-2xl bg-slate-900 border border-indigo-700/60 mb-5">
          <h3 className="text-lg font-semibold mb-2">Subscription pricing — Primary Admin only</h3>
          <p className="text-sm text-slate-400 mb-4">Set the price and billing period for the Unlimited Practice plan. The same price and period apply at renewal. These settings are saved in D1 and used on the student checkout. The secondary administrator cannot view or change them.</p>
          <div className="mb-4 rounded-xl border border-emerald-800 bg-emerald-950/30 p-3">
            <p className="text-sm font-semibold text-emerald-200">Plan: Unlimited Practice</p>
            <p className="text-xs text-emerald-100/70 mt-1">Unlimited AI teacher conversations, lessons and practice during the paid subscription period.</p>
          </div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">Subscription price (₹, whole rupees)</label>
          <input type="number" min="0" max="10000000" step="1" value={coursePriceValue} onChange={e=>setCoursePriceValue(e.target.value)} className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white mb-3" />
          <label className="block text-xs font-semibold text-slate-300 mb-2">Billing period</label>
          <select value={billingIntervalUnit} onChange={e=>setBillingIntervalUnit(e.target.value as BillingIntervalUnit)} className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white mb-3">
            <option value="hour">Per hour</option><option value="day">Per day</option><option value="week">Per week</option><option value="month">Per month</option><option value="quarter">Per quarter (3 months)</option><option value="year">Per year</option><option value="custom">Other / custom duration</option>
          </select>
          {billingIntervalUnit === 'custom' ? <>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Custom duration (number of days)</label>
            <input type="number" min="1" max="3650" step="1" value={billingCustomDaysValue} onChange={e=>setBillingCustomDaysValue(e.target.value)} className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white mb-3" />
          </> : <>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Number of periods (e.g. 3 months or 2 years)</label>
            <input type="number" min="1" max="120" step="1" value={billingIntervalCountValue} onChange={e=>setBillingIntervalCountValue(e.target.value)} className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white mb-3" />
          </>}
          <label className="block text-xs font-semibold text-slate-300 mb-2">GST rate (%)</label>
          <input type="number" min="0" max="100" step="0.01" value={gstRateValue} onChange={e=>setGstRateValue(e.target.value)} className="w-full px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white mb-3" />
          <p className="text-xs text-slate-400 mb-3">The renewal price will automatically match this subscription price. No separate renewal price is needed.</p>
          <button onClick={savePricingSettings} disabled={savingPricing} className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-sm">{savingPricing ? 'Saving prices…' : 'Save subscription pricing'}</button>
          {pricingMessage && <p className="text-sm text-emerald-300 mt-3">{pricingMessage}</p>}
        </div>}
        <div className="max-w-xl p-5 rounded-2xl bg-slate-900 border border-slate-800 mb-5">
          <h3 className="text-lg font-semibold mb-2">Free trial duration</h3>
          <p className="text-sm text-slate-400 mb-4">Choose how long a new student can use the free trial. Changes apply only to future trials; existing trials are not reset.</p>
          <div className="flex gap-3 mb-3">
            <input type="number" min="1" step="1" value={trialDurationValue} onChange={e=>setTrialDurationValue(e.target.value)} className="w-28 px-3 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white" />
            <select value={trialDurationUnit} onChange={e=>setTrialDurationUnit(e.target.value as 'minutes'|'hours'|'days')} className="px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white"><option value="minutes">Minutes</option><option value="hours">Hours</option><option value="days">Days</option></select>
          </div>
          <button onClick={saveTrialSettings} disabled={savingTrial} className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-sm">{savingTrial?'Saving…':'Save trial duration'}</button>
          {trialMessage && <p className="text-sm text-emerald-300 mt-3">{trialMessage}</p>}
        </div>
        <div className="max-w-xl p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 className="text-lg font-semibold mb-2">Second administrator password</h3>
          <p className="text-sm text-slate-400 mb-4">Set or reset the password for yashsamir.desai@skema.edu. Only the primary administrator can use this control.</p>
          <label className="block text-xs font-semibold text-slate-300 mb-2">New password (minimum 8 characters)</label>
          <input type="password" autoComplete="new-password" value={secondAdminPassword} onChange={e=>setSecondAdminPassword(e.target.value)} placeholder="Enter a new password" className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white mb-3" />
          <button onClick={saveSecondAdminPassword} disabled={savingPassword || secondAdminPassword.length<8} className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-sm">{savingPassword?'Saving…':'Save second administrator password'}</button>
          {passwordMessage && <p className="text-sm text-emerald-300 mt-3">{passwordMessage}</p>}
        </div>

      </section>}
    </div>
  </div>;
};
