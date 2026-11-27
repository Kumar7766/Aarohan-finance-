import React, { useState } from 'react';
import { Toaster } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { AarohanProvider, useAarohan } from './context/AarohanContext';
import { AarohanLogo } from './components/brand/AarohanLogo';
import { MobileAppShell } from './components/mobile/MobileAppShell';
import { AdminWorkspace } from './components/admin/AdminWorkspace';
import { ExecutivePortal } from './components/executive/ExecutivePortal';
import { LenderPartnerPortal } from './components/lender/LenderPartnerPortal';
import { Modal } from './components/ui/primitives';
import { PortalMode } from './types/fintech';

const PORTAL_TABS: { id: PortalMode; label: string }[] = [
  { id: 'mobile', label: 'Customer Mobile App' },
  { id: 'admin', label: 'Admin CRM Dashboard' },
  { id: 'executive', label: 'Loan Executive Portal' },
  { id: 'lender', label: 'Lender Partner Desk' },
];

const PlatformShell: React.FC = () => {
  const { portalMode, setPortalMode } = useAarohan();
  const [complianceModalOpen, setComplianceModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] text-[#14213D]">
      {/* Top 3-Zone Portal Bar */}
      <header className="no-print h-[52px] bg-white border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-8 sticky top-0 z-40">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setPortalMode('mobile');
          }}
          className="shrink-0"
        >
          <AarohanLogo size="sm" />
        </a>

        <nav
          aria-label="Platform workspace switcher"
          className="flex items-center gap-1 sm:gap-5 overflow-x-auto no-scrollbar"
        >
          {PORTAL_TABS.map((tab) => {
            const active = portalMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPortalMode(tab.id)}
                className={`px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#145CE5] text-[#0B2454]'
                    : 'border-transparent text-[#718096] hover:text-[#0B2454]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setComplianceModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#EAF2FF] hover:bg-[#D7E6FF] text-[#145CE5] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>LSP Disclosures</span>
          </button>
        </div>
      </header>

      {/* Active Workspace */}
      <div className="flex-1">
        {portalMode === 'mobile' && <MobileAppShell />}
        {portalMode === 'admin' && <AdminWorkspace />}
        {portalMode === 'executive' && <ExecutivePortal />}
        {portalMode === 'lender' && <LenderPartnerPortal />}
      </div>

      {/* Quiet Compliance & Brand Footer */}
      {portalMode !== 'admin' && (
        <footer className="no-print bg-white border-t border-[#E2E8F0] px-6 py-4 text-xs text-[#718096]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>
              <strong className="text-[#0B2454]">Aarohan Finance</strong> · Your Trusted Financial Partner · Loan Consultancy & LSP Platform
            </p>
            <p>
              Developed by <strong className="text-[#0B2454]">Trionex India</strong> · Software · Cloud · Product
            </p>
          </div>
        </footer>
      )}

      {/* Compliance Disclosure Modal */}
      <Modal
        open={complianceModalOpen}
        onClose={() => setComplianceModalOpen(false)}
        title="Aarohan Finance — Trust & Regulatory Disclosures"
        subtitle="Developed by Trionex India"
      >
        <div className="space-y-3 text-xs text-[#475569] leading-relaxed">
          <p>
            <strong className="text-[#0B2454]">Business Role:</strong> Aarohan Finance operates strictly as a Loan Service Provider (LSP) / Digital Loan Consultancy and Direct Selling Agent (DSA) platform. Aarohan Finance is not a bank, NBFC, or direct lender.
          </p>
          <p>
            <strong className="text-[#0B2454]">Underwriting & Sanctions:</strong> Final credit underwriting, interest rates, processing fees, loan sanction, and direct disbursement are the sole responsibility of the authorized RBI-regulated partner bank or NBFC.
          </p>
          <p>
            <strong className="text-[#0B2454]">Indicative Calculations:</strong> All EMI calculators, eligibility estimates, and benchmark ROI bands shown in the customer interface are indicative estimates and do not constitute binding lender offers.
          </p>
          <p>
            <strong className="text-[#0B2454]">Demo Architecture Notice:</strong> This interactive frontend uses illustrative mock data and local reactive state, structured cleanly for backend integration with NestJS/Node.js, PostgreSQL, OTP gateways, and lender partner APIs.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default function App() {
  return (
    <AarohanProvider>
      <Toaster position="top-right" richColors />
      <PlatformShell />
    </AarohanProvider>
  );
}
