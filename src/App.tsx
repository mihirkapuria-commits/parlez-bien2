import React, { useState, useEffect } from 'react';
import { User, ExplanationLanguage, AdminSettings } from './types';
import { INITIAL_ADMIN_SETTINGS, MOCK_USERS } from './data/mockData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingHomepage } from './components/LandingHomepage';
import { AuthModal } from './components/AuthModal';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminDashboard } from './components/AdminDashboard';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { DashboardSidebar } from './components/dashboard/DashboardSidebar';
import { MyLearningView } from './components/dashboard/MyLearningView';
import { AITeacherView } from './components/dashboard/AITeacherView';
import { SpeakingPracticeView } from './components/dashboard/SpeakingPracticeView';
import { ReadingCoachView } from './components/dashboard/ReadingCoachView';
import { WritingCoachView } from './components/dashboard/WritingCoachView';
import { ListeningPracticeView } from './components/dashboard/ListeningPracticeView';
import { TEFPrepView } from './components/dashboard/TEFPrepView';
import { TCFPrepView } from './components/dashboard/TCFPrepView';
import { MockExamsView } from './components/dashboard/MockExamsView';
import { MyProgressView } from './components/dashboard/MyProgressView';
import { ExploreFrenchView } from './components/dashboard/ExploreFrenchView';
import { HistoryCultureView } from './components/dashboard/HistoryCultureView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(response => response.json())
      .then(data => { if (data.user) { setCurrentUser(data.user as User); setActiveModule('learning'); } })
      .catch(() => setCurrentUser(null))
      .finally(() => setSessionLoading(false));
  }, []);

  // The database is the source of truth for every displayed price.
  useEffect(() => {
    fetch('/api/public/pricing', { credentials: 'include', cache: 'no-store' })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not load current prices.');
        setAdminSettings(current => ({
          ...current,
          coursePrice: Number(data.coursePrice),
          gstRate: Number(data.gstRate),
          renewalPrice: Number(data.coursePrice),
          billingIntervalUnit: data.billingIntervalUnit || 'year',
          billingIntervalCount: Number(data.billingIntervalCount || 1),
          billingCustomDays: Number(data.billingCustomDays || 30)
        }));
      })
      .catch(error => console.error('ParlezBien pricing load failed:', error));
  }, []);

  const [activeModule, setActiveModule] = useState<string>(() => {
    if (window.location.hash === '#privacy') return 'privacy';
    return 'homepage';
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [adminDashboardOpen, setAdminDashboardOpen] = useState(false);

  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => {
    const saved = localStorage.getItem('parlezbien_admin_settings');
    return saved ? JSON.parse(saved) : INITIAL_ADMIN_SETTINGS;
  });

  // Handle hash changes for URL routing
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#privacy') {
        setActiveModule('privacy');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Free trial timer check
  useEffect(() => {
    if (!currentUser || currentUser.subscription.active || !currentUser.subscription.trialActive) return;

    const interval = setInterval(() => {
      const elapsedMinutes = (Date.now() - currentUser.subscription.trialStartedAt) / 60000;
      if (elapsedMinutes >= currentUser.subscription.trialDurationMinutes) {
        const key = `parlezbien_trial_expiry_prompted_${currentUser.id}`;
        if (localStorage.getItem(key) !== '1') {
          localStorage.setItem(key, '1');
          setCheckoutModalOpen(true);
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setActiveModule('learning');
  };

  const handleRegisterSuccess = (user: User) => {
    setCurrentUser(user);
    setActiveModule('learning');
  };

  const handleLogout = () => {
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    setCurrentUser(null);
    setActiveModule('homepage');
  };

  const handleSelectLanguage = (lang: ExplanationLanguage) => {
    if (currentUser) {
      const updated = { ...currentUser, explanationLanguage: lang };
      setCurrentUser(updated);
      
    }
  };

  const handleUpdateAdminSettings = (newSettings: AdminSettings) => {
    setAdminSettings(newSettings);
    localStorage.setItem('parlezbien_admin_settings', JSON.stringify(newSettings));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {sessionLoading && <div className="fixed inset-0 z-[100] bg-slate-950 flex items-center justify-center text-slate-300">Loading ParlezBien…</div>}
      
      {/* Privacy Policy Full-Page View */}
      {activeModule === 'privacy' ? (
        <PrivacyPolicyView
          onBackToHome={() => {
            setActiveModule('homepage');
            window.location.hash = '';
          }}
          currentLang={currentUser?.explanationLanguage || 'English'}
        />
      ) : currentUser && activeModule !== 'homepage' ? (
        <div className="flex h-screen overflow-hidden">
          <DashboardSidebar
            activeModule={activeModule}
            onSelectModule={setActiveModule}
            currentUser={currentUser}
            onLogout={handleLogout}
            onOpenCheckout={() => setCheckoutModalOpen(true)}
          />

          <main className="flex-1 overflow-y-auto bg-slate-950">
            {activeModule === 'learning' && <MyLearningView currentUser={currentUser} onNavigateModule={setActiveModule} />}
            {activeModule === 'ai_teacher' && <AITeacherView currentUser={currentUser} />}
            {activeModule === 'speaking' && <SpeakingPracticeView currentUser={currentUser} />}
            {activeModule === 'reading' && <ReadingCoachView currentUser={currentUser} />}
            {activeModule === 'writing' && <WritingCoachView currentUser={currentUser} />}
            {activeModule === 'listening' && <ListeningPracticeView currentUser={currentUser} />}
            {activeModule === 'tef_prep' && <TEFPrepView currentUser={currentUser} />}
            {activeModule === 'tcf_prep' && <TCFPrepView currentUser={currentUser} />}
            {activeModule === 'mock_exams' && <MockExamsView currentUser={currentUser} />}
            {activeModule === 'progress' && <MyProgressView currentUser={currentUser} />}
            {activeModule === 'explore' && <ExploreFrenchView currentUser={currentUser} />}
            {activeModule === 'culture' && <HistoryCultureView currentUser={currentUser} />}
          </main>
        </div>
      ) : (
        <>
          <Navbar
            currentUser={currentUser}
            onOpenAuth={(mode) => { setAuthModalMode(mode); setAuthModalOpen(true); }}
            onLogout={handleLogout}
            onSelectLanguage={handleSelectLanguage}
            onNavigateHome={() => setActiveModule('homepage')}
            onOpenDashboard={() => setActiveModule('learning')}
            onOpenAdmin={() => setAdminDashboardOpen(true)}
            onOpenCheckout={() => setCheckoutModalOpen(true)}
          />

          <main className="flex-1">
            <LandingHomepage
              onOpenAuth={(mode) => { setAuthModalMode(mode); setAuthModalOpen(true); }}
              onOpenCheckout={() => setCheckoutModalOpen(true)}
              currentLang={currentUser?.explanationLanguage || 'English'}
              adminSettings={adminSettings}
            />
          </main>

          <Footer
            onOpenPrivacy={() => {
              setActiveModule('privacy');
              window.location.hash = '#privacy';
            }}
          />
        </>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
      />

      <CheckoutModal
        isOpen={checkoutModalOpen}
        currentUser={currentUser}
        adminSettings={adminSettings}
        onClose={() => setCheckoutModalOpen(false)}
        onPaymentSuccess={() => {
          if (currentUser) {
            const updated = {
              ...currentUser,
              subscription: { ...currentUser.subscription, active: true }
            };
            setCurrentUser(updated);
          }
        }}
        onOpenAuth={() => { setAuthModalMode('login'); setAuthModalOpen(true); }}
      />

      <AdminDashboard
        isOpen={adminDashboardOpen || activeModule === 'admin'}
        onClose={() => { setAdminDashboardOpen(false); if (activeModule === 'admin') setActiveModule('learning'); }}
        adminSettings={adminSettings}
        onUpdateSettings={handleUpdateAdminSettings}
        isPrimaryAdmin={currentUser?.email?.trim().toLowerCase() === 'mihirkapuria@gmail.com'}
      />

    </div>
  );
}
