import React, { useState } from 'react';
import { ChevronRight, FilePlus2 } from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { StatusTag } from '../../ui/StatusTag';

interface MyApplicationsScreenProps {
  onViewDetails: (appId: string) => void;
  onStartNew: () => void;
}

type FilterTab = 'All' | 'Active' | 'Approved' | 'Rejected' | 'Completed';

export const MyApplicationsScreen: React.FC<MyApplicationsScreenProps> = ({
  onViewDetails,
  onStartNew,
}) => {
  const { applications } = useAarohan();
  const [tab, setTab] = useState<FilterTab>('All');

  const filtered = applications.filter((app) => {
    if (tab === 'All') return true;
    if (tab === 'Active') {
      return ['Application Submitted', 'Initial Verification', 'Partner Received', 'Lender Review'].includes(
        app.status
      );
    }
    if (tab === 'Approved') return app.status === 'Approved';
    if (tab === 'Rejected') return app.status === 'Rejected';
    if (tab === 'Completed') return app.status === 'Disbursed';
    return true;
  });

  const tabs: FilterTab[] = ['All', 'Active', 'Approved', 'Rejected', 'Completed'];

  return (
    <div className="bg-[#F6F8FC] min-h-full pb-8">
      <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-4 pt-3 pb-2.5">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-base font-bold text-[#0B2454]">My Applications</h1>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#145CE5] cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 min-h-[34px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === t
                  ? 'bg-[#0B2454] text-white'
                  : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0B2454]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <p className="text-[11px] text-[#718096]">
          Showing illustrative application records ({filtered.length}).
        </p>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-bold text-[#0B2454]">No {tab.toLowerCase()} applications</p>
            <p className="text-xs text-[#718096]">
              Explore loan options or submit a new consultancy enquiry anytime.
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="px-4 min-h-[42px] rounded-xl bg-[#145CE5] text-white text-xs font-semibold cursor-pointer"
            >
              Start Loan Application
            </button>
          </div>
        ) : (
          filtered.map((app) => (
            <div
              key={app.id}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#718096] tabular-nums">
                    {app.id}
                  </span>
                  <h2 className="text-sm font-bold text-[#0B2454] mt-0.5">
                    {LOAN_CATEGORY_LABELS[app.loanCategory]}
                  </h2>
                </div>
                <StatusTag status={app.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#F1F5F9]">
                <div>
                  <p className="text-[10px] text-[#718096]">Requested Amount</p>
                  <p className="font-bold text-[#0B2454] tabular-nums mt-0.5">
                    {formatINR(app.requestedAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#718096]">Submitted Date</p>
                  <p className="font-semibold text-[#475569] tabular-nums mt-0.5">
                    {app.submittedAt}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onViewDetails(app.id)}
                className="w-full min-h-[42px] rounded-xl bg-[#EAF2FF] hover:bg-[#D7E6FF] text-[#145CE5] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>View Details & Timeline</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
