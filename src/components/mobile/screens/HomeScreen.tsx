import React, { useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  Calculator,
  Car,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Headphones,
  Home,
  ShieldCheck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { AarohanLogo } from '../../brand/AarohanLogo';
import { useAarohan } from '../../../context/AarohanContext';
import { HERO_IMAGE } from '../../../data/mockData';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { LoanCategoryId } from '../../../types/fintech';
import { StatusTag } from '../../ui/StatusTag';

interface HomeScreenProps {
  onNavigate: (tab: 'home' | 'loans' | 'apply' | 'track' | 'profile', options?: { loanId?: LoanCategoryId; subScreen?: 'emi' | 'docs' | 'apps' | 'notifications' | 'support' }) => void;
}

const categoryIcon: Record<LoanCategoryId, React.ReactNode> = {
  personal: <UserCheck className="w-5 h-5 text-[#145CE5]" />,
  home: <Home className="w-5 h-5 text-[#145CE5]" />,
  business: <Briefcase className="w-5 h-5 text-[#145CE5]" />,
  vehicle: <Car className="w-5 h-5 text-[#145CE5]" />,
  education: <GraduationCap className="w-5 h-5 text-[#145CE5]" />,
  lap: <Building2 className="w-5 h-5 text-[#145CE5]" />,
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { customerUser, loanProducts, applications, notifications } = useAarohan();
  const [eligIncome, setEligIncome] = useState(85000);
  const [eligObligation, setEligObligation] = useState(12000);
  const [eligResult, setEligResult] = useState<number | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const latestApp = applications[0];

  const handleCheckEligibility = () => {
    const netDisposable = Math.max(0, eligIncome * 0.5 - eligObligation);
    // Approximate 60-month personal loan multiplier at ~11.5% indicative
    const estimated = Math.round((netDisposable * 45) / 10000) * 10000;
    setEligResult(Math.max(50000, estimated));
  };

  return (
    <div className="pb-6 bg-[#F6F8FC]">
      {/* Mobile Header */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 h-[56px] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <AarohanLogo size="sm" />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('profile', { subScreen: 'notifications' })}
            aria-label="Notifications"
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 text-[#14213D] cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#145CE5]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Open profile"
            className="w-9 h-9 rounded-full bg-[#0B2454] text-white text-xs font-bold flex items-center justify-center cursor-pointer"
          >
            {customerUser.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)}
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-6">
        {/* Greeting + Hero Banner */}
        <div>
          <p className="text-xs font-medium text-[#718096]">
            Hello, {customerUser.name.split(' ')[0]}
          </p>
          <div className="mt-2 rounded-2xl overflow-hidden bg-[#0B2454] text-white relative border border-[#0B2454]">
            <div className="h-32 w-full relative overflow-hidden">
              <img
                src={HERO_IMAGE}
                alt="Modern Indian home interior"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2454] via-[#0B2454]/70 to-transparent" />
            </div>
            <div className="p-4 -mt-10 relative">
              <h1 className="text-xl font-bold leading-snug text-white">
                Find the Right Loan for Your Needs
              </h1>
              <p className="text-xs text-blue-100 mt-1.5 leading-relaxed">
                Simple, transparent and convenient loan assistance.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('loans')}
                className="mt-4 w-full min-h-[44px] bg-[#145CE5] hover:bg-[#3278F6] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Explore Loan Options</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Latest Application Status */}
        {latestApp && (
          <button
            type="button"
            onClick={() => onNavigate('track')}
            className="w-full text-left bg-white border border-[#E2E8F0] rounded-2xl p-4 hover:border-[#3278F6] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#718096] tabular-nums">
                Latest Application · {latestApp.id}
              </span>
              <StatusTag status={latestApp.status} />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[#0B2454]">
                  {LOAN_CATEGORY_LABELS[latestApp.loanCategory]}
                </p>
                <p className="text-xs text-[#718096] mt-0.5 tabular-nums">
                  {formatINR(latestApp.requestedAmount)} · Updated {latestApp.lastUpdatedAt}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#718096] shrink-0" />
            </div>
          </button>
        )}

        {/* Six Loan Categories */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#0B2454]">Loan Solutions</h2>
            <button
              type="button"
              onClick={() => onNavigate('loans')}
              className="text-xs font-semibold text-[#145CE5] cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {loanProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-[#EAF2FF] flex items-center justify-center mb-2.5">
                    {categoryIcon[product.id]}
                  </div>
                  <h3 className="text-sm font-bold text-[#0B2454] leading-snug">
                    {product.title}
                  </h3>
                  <p className="text-[11px] text-[#718096] mt-1 line-clamp-2 leading-relaxed">
                    {product.shortDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('loans', { loanId: product.id })}
                  className="mt-3 w-full min-h-[38px] rounded-lg bg-[#EAF2FF] hover:bg-[#D7E6FF] text-[#145CE5] text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Explore</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Check Your Loan Eligibility */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4 text-[#145CE5]" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0B2454]">Check Your Loan Eligibility</h2>
              <p className="text-[11px] text-[#718096]">Indicative consultancy estimate based on monthly cashflow</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#718096] mb-1">
                Monthly Income (₹)
              </label>
              <input
                type="number"
                value={eligIncome}
                onChange={(e) => setEligIncome(Number(e.target.value) || 0)}
                className="w-full h-10 px-3 text-xs font-semibold tabular-nums border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#145CE5]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#718096] mb-1">
                Existing EMIs (₹)
              </label>
              <input
                type="number"
                value={eligObligation}
                onChange={(e) => setEligObligation(Number(e.target.value) || 0)}
                className="w-full h-10 px-3 text-xs font-semibold tabular-nums border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#145CE5]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckEligibility}
            className="w-full min-h-[44px] bg-[#0B2454] hover:bg-[#145CE5] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Estimate Indicative Eligibility
          </button>

          {eligResult !== null && (
            <div className="p-3 rounded-xl bg-[#EAF2FF] border border-[#C5DAFF]">
              <p className="text-[11px] text-[#0B2454]">Indicative Unsecured Capacity</p>
              <p className="text-lg font-bold text-[#145CE5] tabular-nums mt-0.5">
                Up to {formatINR(eligResult)}
              </p>
              <p className="text-[10px] text-[#475569] mt-1">
                Indicative estimate only, not a lender offer or guarantee.
              </p>
            </div>
          )}
        </div>

        {/* EMI Calculator Quick Card */}
        <button
          type="button"
          onClick={() => onNavigate('loans', { subScreen: 'emi' })}
          className="w-full text-left bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center justify-between hover:border-[#145CE5] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B2454] text-white flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B2454]">EMI Calculator</h3>
              <p className="text-xs text-[#718096]">Plan monthly repayment & interest split</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#718096]" />
        </button>

        {/* How It Works */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
          <h2 className="text-sm font-bold text-[#0B2454] mb-3">How It Works</h2>
          <div className="space-y-3">
            {[
              { step: '01', title: 'Compare & Apply', desc: 'Select your loan category and submit basic financial details.' },
              { step: '02', title: 'Document Verification', desc: 'Aarohan advisors verify KYC and income files securely.' },
              { step: '03', title: 'Lender Partner Review', desc: 'Matched RBI-regulated bank or NBFC underwrites your case.' },
              { step: '04', title: 'Sanction & Disbursement', desc: 'Receive direct offer & disbursement from the authorized lender.' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#EAF2FF] text-[#145CE5] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {item.step}
                </span>
                <div>
                  <p className="text-xs font-bold text-[#14213D]">{item.title}</p>
                  <p className="text-[11px] text-[#718096] mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Why Choose Aarohan Finance */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
          <h2 className="text-sm font-bold text-[#0B2454]">Why Choose Aarohan Finance</h2>
          {[
            'Authorized multi-lender comparison across leading banks & NBFCs',
            'Zero upfront consultancy fee & transparent lender fee disclosure',
            'Dedicated relationship manager from file prep to disbursement',
            'Consent-first document handling with full audit transparency',
          ].map((point) => (
            <div key={point} className="flex items-start gap-2.5 text-xs text-[#475569]">
              <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
              <span>{point}</span>
            </div>
          ))}
        </div>

        {/* Customer Support */}
        <div className="bg-[#0B2454] text-white rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5 text-blue-200" />
            </div>
            <div>
              <p className="text-xs font-bold">Need Loan Assistance?</p>
              <p className="text-[11px] text-blue-200">Mon–Sat · 9:30 AM to 6:30 PM IST</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile', { subScreen: 'support' })}
            className="px-3 min-h-[38px] rounded-lg bg-[#145CE5] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Support
          </button>
        </div>

        <div className="flex items-start gap-2 text-[10px] text-[#718096] px-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#145CE5] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Aarohan Finance (Trionex India) is a loan consultancy and facilitation platform, not a bank. Final underwriting, interest rates, and disbursement rest with the authorized lender.
          </p>
        </div>
      </div>
    </div>
  );
};
