import React from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calculator,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
  Home,
  Info,
  UserCheck,
} from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { LoanCategoryId } from '../../../types/fintech';

interface LoansCatalogScreenProps {
  selectedLoanId: LoanCategoryId | null;
  onSelectLoan: (id: LoanCategoryId | null) => void;
  onApplyNow: (id: LoanCategoryId) => void;
  onOpenEmi: () => void;
}

const iconMap: Record<LoanCategoryId, React.ReactNode> = {
  personal: <UserCheck className="w-6 h-6 text-[#145CE5]" />,
  home: <Home className="w-6 h-6 text-[#145CE5]" />,
  business: <Briefcase className="w-6 h-6 text-[#145CE5]" />,
  vehicle: <Car className="w-6 h-6 text-[#145CE5]" />,
  education: <GraduationCap className="w-6 h-6 text-[#145CE5]" />,
  lap: <Building2 className="w-6 h-6 text-[#145CE5]" />,
};

export const LoansCatalogScreen: React.FC<LoansCatalogScreenProps> = ({
  selectedLoanId,
  onSelectLoan,
  onApplyNow,
  onOpenEmi,
}) => {
  const { loanProducts } = useAarohan();
  const activeProduct = selectedLoanId
    ? loanProducts.find((p) => p.id === selectedLoanId) ?? null
    : null;

  if (activeProduct) {
    return (
      <div className="bg-[#F6F8FC] min-h-full pb-8">
        <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-4 h-[52px] flex items-center justify-between">
          <button
            type="button"
            onClick={() => onSelectLoan(null)}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2454] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Loans</span>
          </button>
          <span className="text-sm font-bold text-[#0B2454] truncate">{activeProduct.title}</span>
          <button
            type="button"
            onClick={onOpenEmi}
            aria-label="Open EMI Calculator"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#145CE5] cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {activeProduct.bannerImage && (
            <div className="rounded-2xl overflow-hidden h-40 border border-[#E2E8F0] bg-[#EAF2FF]">
              <img
                src={activeProduct.bannerImage}
                alt={activeProduct.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
                {iconMap[activeProduct.id]}
              </div>
              <div>
                <h1 className="text-lg font-bold text-[#0B2454]">{activeProduct.title}</h1>
                <p className="text-xs text-[#145CE5] font-medium tabular-nums">
                  {activeProduct.indicativeRateRange}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">{activeProduct.fullDesc}</p>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E2E8F0]">
              <div>
                <p className="text-[10px] text-[#718096]">Max Quantum</p>
                <p className="text-xs font-bold text-[#0B2454] tabular-nums mt-0.5">
                  {activeProduct.maxAmountLabel}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#718096]">Tenure</p>
                <p className="text-xs font-bold text-[#0B2454] tabular-nums mt-0.5">
                  {activeProduct.tenureRange}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#718096]">Turnaround</p>
                <p className="text-xs font-bold text-[#0B2454] tabular-nums mt-0.5">
                  {activeProduct.processingTime}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[#0B2454]">Eligibility Overview</h2>
            {activeProduct.eligibility.map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-xs text-[#475569]">
                <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[#0B2454]">Required Documents</h2>
            {activeProduct.requiredDocs.map((doc) => (
              <div key={doc} className="flex items-start gap-2.5 text-xs text-[#475569]">
                <FileText className="w-4 h-4 text-[#145CE5] shrink-0 mt-0.5" />
                <span>{doc}</span>
              </div>
            ))}
          </div>

          <div className="bg-[#EAF2FF] border border-[#C5DAFF] rounded-2xl p-3.5 flex items-start gap-2.5 text-[11px] text-[#0B2454]">
            <Info className="w-4 h-4 text-[#145CE5] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Rates & terms displayed are indicative lender benchmarks. Final sanction, ROI, and fees are solely determined by the authorized partner bank/NBFC.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenEmi}
              className="min-h-[48px] rounded-xl border border-[#CBD5E1] bg-white text-[#0B2454] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>EMI Estimate</span>
            </button>
            <button
              type="button"
              onClick={() => onApplyNow(activeProduct.id)}
              className="min-h-[48px] rounded-xl bg-[#145CE5] hover:bg-[#0F49B8] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Apply Now</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F8FC] min-h-full pb-6">
      <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-4 h-[52px] flex items-center justify-between">
        <h1 className="text-base font-bold text-[#0B2454]">Loan Catalog</h1>
        <button
          type="button"
          onClick={onOpenEmi}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF2FF] text-[#145CE5] text-xs font-semibold cursor-pointer"
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>EMI Calc</span>
        </button>
      </div>

      <div className="p-4 space-y-4">
        <p className="text-xs text-[#718096] leading-relaxed">
          Explore six structured credit advisory products facilitated with RBI-regulated lender partners.
        </p>

        {loanProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
                  {iconMap[product.id]}
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0B2454]">{product.title}</h2>
                  <p className="text-[11px] font-medium text-[#145CE5] tabular-nums">
                    {product.indicativeRateRange}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#0B2454] tabular-nums shrink-0">
                {product.maxAmountLabel}
              </span>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">{product.shortDesc}</p>

            <div className="pt-2 border-t border-[#F1F5F9] space-y-1.5">
              <p className="text-[11px] font-semibold text-[#14213D]">Key Eligibility & Docs</p>
              <p className="text-[11px] text-[#718096]">
                {product.eligibility[0]} · {product.requiredDocs[0]}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-[#718096]">
                <Clock className="w-3.5 h-3.5 text-[#145CE5]" />
                <span>Typical lender review: {product.processingTime}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onSelectLoan(product.id)}
                className="min-h-[42px] rounded-xl border border-[#CBD5E1] text-[#0B2454] text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                View Details
              </button>
              <button
                type="button"
                onClick={() => onApplyNow(product.id)}
                className="min-h-[42px] rounded-xl bg-[#145CE5] hover:bg-[#0F49B8] text-white text-xs font-semibold cursor-pointer"
              >
                Apply Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
