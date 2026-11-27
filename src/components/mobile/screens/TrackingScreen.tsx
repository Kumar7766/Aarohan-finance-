import React from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  FileWarning,
  UploadCloud,
} from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { StatusTag } from '../../ui/StatusTag';

interface TrackingScreenProps {
  selectedAppId: string;
  onSelectApp: (id: string) => void;
  onOpenDocuments: () => void;
}

export const TrackingScreen: React.FC<TrackingScreenProps> = ({
  selectedAppId,
  onSelectApp,
  onOpenDocuments,
}) => {
  const { applications, lenders } = useAarohan();
  const app = applications.find((a) => a.id === selectedAppId) ?? applications[0];
  const partner = lenders.find((l) => l.id === app?.lenderPartnerId);

  if (!app) return null;

  return (
    <div className="bg-[#F6F8FC] min-h-full pb-8">
      <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-4 h-[52px] flex items-center justify-between gap-2">
        <h1 className="text-base font-bold text-[#0B2454]">Application Tracking</h1>
        <select
          value={app.id}
          onChange={(e) => onSelectApp(e.target.value)}
          aria-label="Select application to track"
          className="h-8 px-2 text-[11px] font-semibold tabular-nums border border-[#CBD5E1] rounded-lg bg-white text-[#0B2454]"
        >
          {applications.map((a) => (
            <option key={a.id} value={a.id}>
              {a.id}
            </option>
          ))}
        </select>
      </div>

      <div className="p-4 space-y-4">
        {/* Reference Summary */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] text-[#718096] font-mono tabular-nums">{app.id}</p>
              <h2 className="text-base font-bold text-[#0B2454] mt-0.5">
                {LOAN_CATEGORY_LABELS[app.loanCategory]}
              </h2>
            </div>
            <StatusTag status={app.status} />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#F1F5F9] text-xs">
            <div>
              <p className="text-[11px] text-[#718096]">Requested Amount</p>
              <p className="font-bold text-[#0B2454] tabular-nums mt-0.5">
                {formatINR(app.requestedAmount)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#718096]">Last Updated</p>
              <p className="font-semibold text-[#0B2454] tabular-nums mt-0.5">
                {app.lastUpdatedAt}
              </p>
            </div>
          </div>

          {partner && (
            <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#475569]">
                <Building2 className="w-4 h-4 text-[#145CE5]" />
                <span>Assigned Lender Partner</span>
              </div>
              <span className="font-bold text-[#0B2454]">{partner.name}</span>
            </div>
          )}

          {app.lenderSanctionedAmount && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
              <p className="font-bold text-[#16A36A]">
                Lender Sanction Offer · {partner?.name}
              </p>
              <p className="text-[#14213D] mt-1 tabular-nums">
                Sanctioned {formatINR(app.lenderSanctionedAmount)} at {app.lenderOfferedRate}
              </p>
            </div>
          )}
        </div>

        {/* Next Action & Pending Docs */}
        <div className="bg-[#EAF2FF] border border-[#C5DAFF] rounded-2xl p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#145CE5] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#0B2454]">Next Action Required</p>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                {app.nextActionRequired}
              </p>
            </div>
          </div>

          {app.pendingDocuments.length > 0 && (
            <div className="pt-2 border-t border-[#C5DAFF] space-y-2">
              <p className="text-[11px] font-semibold text-[#0B2454] flex items-center gap-1.5">
                <FileWarning className="w-3.5 h-3.5 text-[#E9A23B]" />
                <span>Pending Documents ({app.pendingDocuments.length})</span>
              </p>
              {app.pendingDocuments.map((doc) => (
                <p key={doc} className="text-xs text-[#14213D]">
                  • {doc}
                </p>
              ))}
              <button
                type="button"
                onClick={onOpenDocuments}
                className="mt-1 w-full min-h-[42px] rounded-xl bg-[#145CE5] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload Pending Documents</span>
              </button>
            </div>
          )}
        </div>

        {/* 6-Stage Vertical Timeline */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
          <h3 className="text-sm font-bold text-[#0B2454] mb-4">Application Progress Timeline</h3>
          <div className="space-y-0">
            {app.timeline.map((step, idx) => {
              const isLast = idx === app.timeline.length - 1;
              return (
                <div key={step.stage} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        step.completed
                          ? 'bg-[#16A36A] text-white'
                          : step.current
                          ? 'bg-[#145CE5] text-white ring-4 ring-[#EAF2FF]'
                          : 'bg-[#F1F5F9] text-[#94A3B8] border border-[#CBD5E1]'
                      }`}
                    >
                      {step.completed ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                    </div>
                    {!isLast && (
                      <div
                        className={`w-0.5 flex-1 my-1 min-h-[28px] ${
                          step.completed ? 'bg-[#16A36A]' : 'bg-[#E2E8F0]'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs font-bold ${
                          step.completed || step.current ? 'text-[#0B2454]' : 'text-[#718096]'
                        }`}
                      >
                        {idx + 1}. {step.stage}
                      </p>
                      {step.timestamp && (
                        <span className="text-[10px] text-[#718096] tabular-nums shrink-0">
                          {step.timestamp}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#475569] mt-0.5 leading-relaxed">{step.note}</p>
                    {step.actor && (
                      <p className="text-[10px] text-[#718096] mt-0.5">Handled by: {step.actor}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
