import React, { useState } from 'react';
import { Building2, CheckCircle2, FileCheck2, ShieldCheck, XCircle } from 'lucide-react';
import { useAarohan } from '../../context/AarohanContext';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../lib/utils';
import { LoanApplication } from '../../types/fintech';
import { StatusTag } from '../ui/StatusTag';
import { Button, Card, Input, Modal, Select, Textarea } from '../ui/primitives';

export const LenderPartnerPortal: React.FC = () => {
  const { lenders, applications, documents, recordLenderResponse } = useAarohan();
  const activeLenders = lenders.filter((l) => l.active);
  const [selectedLenderId, setSelectedLenderId] = useState(activeLenders[0]?.id ?? 'lnd-hdfc');
  const [reviewApp, setReviewApp] = useState<LoanApplication | null>(null);
  const [decision, setDecision] = useState<'Approved' | 'Rejected' | 'Lender Review'>('Approved');
  const [sanctionAmt, setSanctionAmt] = useState(800000);
  const [offeredRate, setOfferedRate] = useState('11.20% p.a.');
  const [remarks, setRemarks] = useState('');

  const currentLender = lenders.find((l) => l.id === selectedLenderId) ?? activeLenders[0];
  const partnerApps = applications.filter((a) => a.lenderPartnerId === selectedLenderId);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <div className="bg-[#0B2454] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-blue-200 flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            <span>Authorized Lender Partner Underwriting Desk</span>
          </p>
          <h1 className="text-2xl font-bold">{currentLender?.name}</h1>
          <p className="text-xs text-blue-200/85">
            Partner Code: {currentLender?.partnerCode} · Contact: {currentLender?.contactPerson} · Final underwriting, sanction, and disbursement authority rests exclusively with the lender.
          </p>
        </div>

        <div className="shrink-0">
          <label className="block text-[10px] text-blue-200 mb-1">Switch Partner Institution</label>
          <Select
            value={selectedLenderId}
            onChange={(e) => setSelectedLenderId(e.target.value)}
            className="w-60 bg-white text-[#0B2454]"
          >
            {activeLenders.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.type})
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Partner Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-[#718096]">Cases Assigned to {currentLender?.name}</p>
          <p className="text-2xl font-bold text-[#0B2454] tabular-nums mt-1">{partnerApps.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#718096]">Indicative ROI Band</p>
          <p className="text-sm font-bold text-[#145CE5] tabular-nums mt-2">
            {currentLender?.indicativeInterestRange}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#718096]">Minimum CIBIL Policy</p>
          <p className="text-2xl font-bold text-[#0B2454] tabular-nums mt-1">
            {currentLender?.minCibil}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#718096]">Avg Underwriting TAT</p>
          <p className="text-2xl font-bold text-[#16A36A] tabular-nums mt-1">
            {currentLender?.avgTurnaroundDays} Days
          </p>
        </Card>
      </div>

      {/* Forwarded Cases Table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0B2454]">Forwarded Loan Files</h2>
            <p className="text-xs text-[#718096]">
              Review verified customer profiles & submit underwriting decisions directly to Aarohan CRM & Customer App.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A36A]">
            <ShieldCheck className="w-4 h-4" />
            <span>Customer Consent Verified</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                <th className="py-3 px-4">Application & Partner Ref</th>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Loan Category</th>
                <th className="py-3 px-4 text-right">Requested</th>
                <th className="py-3 px-4 text-right">Monthly Income</th>
                <th className="py-3 px-4">Docs Verified</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Underwriting</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {partnerApps.map((app) => {
                const verifiedDocs = documents.filter(
                  (d) => d.applicationId === app.id && d.status === 'Verified'
                ).length;
                return (
                  <tr key={app.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4">
                      <p className="font-mono font-bold text-[#0B2454] tabular-nums">{app.id}</p>
                      <p className="text-[11px] text-[#718096] tabular-nums">
                        {app.lenderReferenceId ?? 'Pending Ref'}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#14213D]">{app.customerName}</p>
                      <p className="text-[11px] text-[#718096]">{app.employerOrBusiness}</p>
                    </td>
                    <td className="py-3 px-4 text-[#475569]">
                      {LOAN_CATEGORY_LABELS[app.loanCategory]}
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-[#0B2454]">
                      {formatINR(app.requestedAmount)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#475569]">
                      {formatINR(app.monthlyIncome)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#145CE5] tabular-nums">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>{verifiedDocs} verified</span>
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusTag status={app.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        onClick={() => {
                          setReviewApp(app);
                          setSanctionAmt(app.requestedAmount);
                          setDecision('Approved');
                          setRemarks('');
                        }}
                      >
                        Record Decision
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {partnerApps.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-[#718096]">
                    No applications currently assigned to {currentLender?.name}. Forward a file from Admin CRM &gt; Loan Applications.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={!!reviewApp}
        onClose={() => setReviewApp(null)}
        title={`Underwriting Decision — ${reviewApp?.id ?? ''}`}
        subtitle={`Issuing Institution: ${currentLender?.name}`}
      >
        {reviewApp && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1">
              <p className="font-bold text-[#0B2454]">
                {reviewApp.customerName} · {LOAN_CATEGORY_LABELS[reviewApp.loanCategory]}
              </p>
              <p className="text-[#475569] tabular-nums">
                Requested: {formatINR(reviewApp.requestedAmount)} · Income: {formatINR(reviewApp.monthlyIncome)}/mo · Existing EMI: {formatINR(reviewApp.existingEmi)}/mo
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Lender Underwriting Outcome
              </label>
              <Select
                value={decision}
                onChange={(e) =>
                  setDecision(e.target.value as 'Approved' | 'Rejected' | 'Lender Review')
                }
              >
                <option value="Approved">Approve Sanction Offer</option>
                <option value="Lender Review">Raise Additional Document Query</option>
                <option value="Rejected">Decline Application</option>
              </Select>
            </div>

            {decision === 'Approved' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                    Sanctioned Amount (₹)
                  </label>
                  <Input
                    type="number"
                    value={sanctionAmt}
                    onChange={(e) => setSanctionAmt(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                    Final Offered ROI
                  </label>
                  <Input value={offeredRate} onChange={(e) => setOfferedRate(e.target.value)} />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Underwriting Remarks
              </label>
              <Textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Specify sanction terms, query details, or decline reason..."
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReviewApp(null)}>
                Cancel
              </Button>
              <Button
                variant={decision === 'Rejected' ? 'danger' : 'primary'}
                onClick={() => {
                  recordLenderResponse(
                    reviewApp.id,
                    decision,
                    decision === 'Approved' ? sanctionAmt : undefined,
                    decision === 'Approved' ? offeredRate : undefined,
                    remarks,
                    currentLender?.name
                  );
                  setReviewApp(null);
                }}
              >
                {decision === 'Approved' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : decision === 'Rejected' ? (
                  <XCircle className="w-4 h-4" />
                ) : null}
                <span>Submit Partner Decision</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
