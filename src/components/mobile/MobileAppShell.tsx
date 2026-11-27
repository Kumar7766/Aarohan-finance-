import React, { useState } from 'react';
import {
  Activity,
  Calculator,
  Compass,
  FilePlus2,
  FolderOpen,
  Home,
  Layers,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react';
import { LoanCategoryId } from '../../types/fintech';
import { useAarohan } from '../../context/AarohanContext';
import { SplashScreen } from './screens/SplashScreen';
import { AuthScreen } from './screens/AuthScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LoansCatalogScreen } from './screens/LoansCatalogScreen';
import { EmiCalculatorScreen } from './screens/EmiCalculatorScreen';
import { ApplyWizardScreen } from './screens/ApplyWizardScreen';
import { TrackingScreen } from './screens/TrackingScreen';
import { MyApplicationsScreen } from './screens/MyApplicationsScreen';
import { DocumentsScreen } from './screens/DocumentsScreen';
import { ProfileScreen } from './screens/ProfileScreen';

type MobileScreenKey =
  | 'splash'
  | 'auth'
  | 'home'
  | 'loans'
  | 'emi'
  | 'apply'
  | 'track'
  | 'my-apps'
  | 'documents'
  | 'profile';

export const MobileAppShell: React.FC = () => {
  const { applications, documents, setPortalMode } = useAarohan();
  // Start directly on Home for immediate usability, with Splash & Login accessible via screen rail or logout
  const [screen, setScreen] = useState<MobileScreenKey>('home');
  const [selectedLoanId, setSelectedLoanId] = useState<LoanCategoryId | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string>(applications[0]?.id ?? 'ARF-2026-00124');
  const [profileSub, setProfileSub] = useState<'main' | 'notifications' | 'privacy' | 'support' | 'edit'>('main');

  const bottomNavTab =
    screen === 'home'
      ? 'home'
      : screen === 'loans' || screen === 'emi'
      ? 'loans'
      : screen === 'apply'
      ? 'apply'
      : screen === 'track' || screen === 'my-apps'
      ? 'track'
      : 'profile';

  const showBottomNav = screen !== 'splash' && screen !== 'auth';

  const handleHomeNavigate = (
    tab: 'home' | 'loans' | 'apply' | 'track' | 'profile',
    options?: {
      loanId?: LoanCategoryId;
      subScreen?: 'emi' | 'docs' | 'apps' | 'notifications' | 'support';
    }
  ) => {
    if (options?.subScreen === 'emi') {
      setScreen('emi');
      return;
    }
    if (options?.subScreen === 'docs') {
      setScreen('documents');
      return;
    }
    if (options?.subScreen === 'apps') {
      setScreen('my-apps');
      return;
    }
    if (options?.subScreen === 'notifications') {
      setProfileSub('notifications');
      setScreen('profile');
      return;
    }
    if (options?.subScreen === 'support') {
      setProfileSub('support');
      setScreen('profile');
      return;
    }
    if (tab === 'loans') {
      setSelectedLoanId(options?.loanId ?? null);
      setScreen('loans');
      return;
    }
    if (tab === 'profile') {
      setProfileSub('main');
    }
    setScreen(tab);
  };

  const screenJumpList: { key: MobileScreenKey; label: string; group: string }[] = [
    { key: 'splash', label: '01. Splash Screen', group: 'Onboarding' },
    { key: 'auth', label: '02. Login / OTP & Register', group: 'Onboarding' },
    { key: 'home', label: '03. Customer Home', group: 'Core App' },
    { key: 'loans', label: '04. Loan Catalog & Details', group: 'Core App' },
    { key: 'emi', label: '05. EMI Calculator', group: 'Tools' },
    { key: 'apply', label: '06. Loan Application Form', group: 'Application' },
    { key: 'track', label: '07. Application Tracking', group: 'Application' },
    { key: 'my-apps', label: '08. My Applications', group: 'Application' },
    { key: 'documents', label: '09. Document Vault', group: 'Account' },
    { key: 'profile', label: '10. Customer Profile', group: 'Account' },
  ];

  const renderMobileScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashScreen onContinue={() => setScreen('auth')} />;
      case 'auth':
        return <AuthScreen onAuthenticated={() => setScreen('home')} />;
      case 'home':
        return <HomeScreen onNavigate={handleHomeNavigate} />;
      case 'loans':
        return (
          <LoansCatalogScreen
            selectedLoanId={selectedLoanId}
            onSelectLoan={setSelectedLoanId}
            onApplyNow={(id) => {
              setSelectedLoanId(id);
              setScreen('apply');
            }}
            onOpenEmi={() => setScreen('emi')}
          />
        );
      case 'emi':
        return (
          <EmiCalculatorScreen
            onBack={() => setScreen('home')}
            onProceedToApply={() => setScreen('apply')}
          />
        );
      case 'apply':
        return (
          <ApplyWizardScreen
            preselectedLoan={selectedLoanId}
            onSubmitted={(newAppId) => {
              setSelectedAppId(newAppId);
              setScreen('track');
            }}
          />
        );
      case 'track':
        return (
          <TrackingScreen
            selectedAppId={selectedAppId}
            onSelectApp={setSelectedAppId}
            onOpenDocuments={() => setScreen('documents')}
          />
        );
      case 'my-apps':
        return (
          <MyApplicationsScreen
            onViewDetails={(appId) => {
              setSelectedAppId(appId);
              setScreen('track');
            }}
            onStartNew={() => setScreen('apply')}
          />
        );
      case 'documents':
        return <DocumentsScreen />;
      case 'profile':
        return (
          <ProfileScreen
            key={profileSub}
            initialSubScreen={profileSub}
            onOpenApplications={() => setScreen('my-apps')}
            onOpenDocuments={() => setScreen('documents')}
            onLogout={() => setScreen('auth')}
          />
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Presentation Rail (Hidden on small mobile devices so mobile gets native full-bleed experience) */}
        <aside className="hidden lg:block lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#145CE5] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4" />
                  <span>Customer Mobile Application · Android & iOS (390 × 844)</span>
                </p>
                <h2 className="text-2xl font-bold text-[#0B2454] mt-1">
                  Transparent Loan Advisory Experience
                </h2>
                <p className="text-sm text-[#718096] mt-1.5 leading-relaxed">
                  Flutter-ready modular screen architecture. Every action inside this mobile preview syncs live with the Admin CRM, Staff Portal, and Lender Partner Hub.
                </p>
              </div>
            </div>

            {/* Quick Screen Index */}
            <div>
              <p className="text-xs font-bold text-[#0B2454] mb-3">
                Interactive Screen Directory (All 10 Screens)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {screenJumpList.map((item) => {
                  const isActive = screen === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        if (item.key === 'profile') setProfileSub('main');
                        if (item.key === 'loans') setSelectedLoanId(null);
                        setScreen(item.key);
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0B2454] text-white border-[#0B2454]'
                          : 'bg-[#F8FAFC] text-[#14213D] border-[#E2E8F0] hover:border-[#145CE5] hover:bg-[#EAF2FF]/40'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Sync Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2E8F0]">
              <div>
                <p className="text-[11px] text-[#718096]">Customer Applications</p>
                <p className="text-xl font-bold text-[#0B2454] tabular-nums mt-0.5">
                  {applications.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#718096]">Vault Documents</p>
                <p className="text-xl font-bold text-[#0B2454] tabular-nums mt-0.5">
                  {documents.length}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#718096]">Connected Portals</p>
                <button
                  type="button"
                  onClick={() => setPortalMode('admin')}
                  className="text-xs font-bold text-[#145CE5] hover:underline mt-1.5 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Inspect in Admin CRM →</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Actions & Trust Architecture */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EAF2FF] flex items-center justify-center">
                <Calculator className="w-4 h-4 text-[#145CE5]" />
              </div>
              <h3 className="text-sm font-bold text-[#0B2454]">Quick Shortcuts</h3>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setScreen('emi')}
                  className="px-3 py-1.5 rounded-lg bg-[#EAF2FF] text-[#145CE5] text-xs font-semibold cursor-pointer"
                >
                  Open EMI Calculator
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('my-apps')}
                  className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] text-[#0B2454] text-xs font-semibold cursor-pointer"
                >
                  My Applications
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('documents')}
                  className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] text-[#0B2454] text-xs font-semibold cursor-pointer"
                >
                  Document Vault
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-[#16A36A]" />
              </div>
              <h3 className="text-sm font-bold text-[#0B2454]">LSP Trust & Compliance</h3>
              <p className="text-xs text-[#718096] leading-relaxed">
                Aarohan Finance acts strictly as a loan consultancy & LSP. Underwriting, rate offers, and disbursements are solely handled by authorized partner banks/NBFCs.
              </p>
            </div>
          </div>
        </aside>

        {/* Interactive 390 x 844 Mobile Viewport */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[390px] h-[844px] bg-[#F6F8FC] lg:rounded-[36px] lg:border-[8px] lg:border-[#0B2454] lg:shadow-2xl overflow-hidden flex flex-col relative">
            {/* Simulated Native Status Bar */}
            <div className="h-7 bg-white border-b border-[#F1F5F9] px-5 flex items-center justify-between text-[10px] font-semibold text-[#0B2454] shrink-0">
              <span className="tabular-nums">9:41</span>
              <span className="text-[#718096]">Aarohan Mobile</span>
              <span className="tabular-nums">5G · 98%</span>
            </div>

            {/* Scrollable Screen Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {renderMobileScreen()}
            </div>

            {/* Bottom Navigation (5 Tabs, Thumb Zone) */}
            {showBottomNav && (
              <nav
                aria-label="Customer mobile navigation"
                className="h-[64px] bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] grid grid-cols-5 items-center shrink-0 px-1"
              >
                {[
                  { id: 'home', label: 'Home', icon: Home, onClick: () => setScreen('home') },
                  {
                    id: 'loans',
                    label: 'Loans',
                    icon: Layers,
                    onClick: () => {
                      setSelectedLoanId(null);
                      setScreen('loans');
                    },
                  },
                  {
                    id: 'apply',
                    label: 'Apply',
                    icon: FilePlus2,
                    onClick: () => setScreen('apply'),
                  },
                  {
                    id: 'track',
                    label: 'Track',
                    icon: Compass,
                    onClick: () => setScreen('track'),
                  },
                  {
                    id: 'profile',
                    label: 'Profile',
                    icon: User,
                    onClick: () => {
                      setProfileSub('main');
                      setScreen('profile');
                    },
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = bottomNavTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onClick}
                      className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                        active ? 'text-[#145CE5]' : 'text-[#718096] hover:text-[#0B2454]'
                      }`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                      <span className="text-[10px] font-semibold leading-none">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Mobile-only quick switchers for Documents / EMI / My Apps */}
      <div className="lg:hidden mt-4 flex items-center justify-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setScreen('emi')}
          className="px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0B2454] inline-flex items-center gap-1.5"
        >
          <Calculator className="w-3.5 h-3.5 text-[#145CE5]" />
          <span>EMI Calc</span>
        </button>
        <button
          type="button"
          onClick={() => setScreen('my-apps')}
          className="px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0B2454] inline-flex items-center gap-1.5"
        >
          <Activity className="w-3.5 h-3.5 text-[#145CE5]" />
          <span>My Apps</span>
        </button>
        <button
          type="button"
          onClick={() => setScreen('documents')}
          className="px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0B2454] inline-flex items-center gap-1.5"
        >
          <FolderOpen className="w-3.5 h-3.5 text-[#145CE5]" />
          <span>Documents</span>
        </button>
      </div>
    </div>
  );
};
