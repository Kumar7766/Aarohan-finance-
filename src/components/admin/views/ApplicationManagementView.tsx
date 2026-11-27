import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileCheck,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { ApplicationStage, LoanApplication } from '../../../types/fintech';
import { StatusTag } from '../../ui/StatusTag';
import { Button, Card, Drawer, Input, Modal, Select, Textarea } from '../../ui/primitives';

interface ApplicationManagementViewProps {
  initialSelectedAppId?: string | null;
  onClearInitialApp?: () => void;
}

export const ApplicationManagementView: React.FC<ApplicationManagementViewProps> = ({
  initialSelectedAppId,
  onClearInitialApp,
}) => {
  const {
    applications,
    lenders,
    staff,
    documents,
    auditLogs,
    assignApplicationExecutive,
    updateApplicationStatus,
    forwardApplicationToLender,
    recordLenderResponse,
    verifyDocument,
    addApplicationNote,
  } = useAarohan();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(initialSelectedAppId ?? null);

  // Handoff modal state
  const [handoffModalOpen, setHandoffModalOpen] = useState(false);
  const [handoffLenderId, setHandoffLenderId] = useState(lenders[0]?.id ?? 'lnd-hdfc');
  const [handoffRef, setHandoffRef] = useState('PRT-REF-2026-901');

  // Lender Response modal
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [respDecision, setRespDecision] = useState<'Approved' | 'Rejected' | 'Lender Review'>('Approved');
  const [respAmount, setRespAmount] = useState(800000);
  const [respRate, setRespRate] = useState('11.25% p.a.');
  const [respRemarks, setRespRemarks] = useState('');

  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    if (initialSelectedAppId) {
      setSelectedAppId(initialSelectedAppId);
      onClearInitialApp?.();
    }
  }, [initialSelectedAppId, onClearInitialApp]);

  const executives = staff.filter((s) => s.role === 'Loan Executive' || s.role === 'Operations Manager');

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      const okCat = catFilter === 'All' || a.loanCategory === catFilter;
      const okStatus = statusFilter === 'All' || a.status === statusFilter;
      const okSearch =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.customerName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q);
      return okCat && okStatus && okSearch;
    });
  }, [applications, search, catFilter, statusFilter]);

  const activeApp: LoanApplication | null = selectedAppId
    ? applications.find((a) => a.id === selectedAppId) ?? null
    : null;

  const appDocs = activeApp ? documents.filter((d) => d.applicationId === activeApp.id) : [];
  const appLogs = activeApp ? auditLogs.filter((l) => l.targetId === activeApp.id) : [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2454]">Loan Application Management</h1>
        <p className="text-xs text-[#718096]">
          Verify customer files, coordinate document checks, forward cases to lender partners, and record underwriting decisions.
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#718096] absolute left-3 top-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search application ID (e.g. ARF-2026-00124) or customer name..."
            className="pl-9"
          />
        </div>
        <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="w-48">
          <option value="All">All Loan Categories</option>
          {Object.entries(LOAN_CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48">
          <option value="All">All Statuses</option>
          <option value="Application Submitted">Application Submitted</option>
          <option value="Initial Verification">Initial Verification</option>
          <option value="Partner Received">Partner Received</option>
          <option value="Lender Review">Lender Review</option>
          <option value="Approved">Approved</option>
          <option value="Disbursed">Disbursed</option>
          <option value="Rejected">Rejected</option>
        </Select>
      </Card>

      {/* Applications Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                <th className="py-3 px-4">Application ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Loan Category</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Executive</th>
                <th className="py-3 px-4">Lender Partner</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {filteredApps.map((app) => {
                const lender = lenders.find((l) => l.id === app.lenderPartnerId);
                return (
                  <tr key={app.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#0B2454] tabular-nums">
                      {app.id}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#14213D]">{app.customerName}</p>
                      <p className="text-[11px] text-[#718096] tabular-nums">{app.phone}</p>
                    </td>
                    <td className="py-3 px-4 text-[#475569]">
                      {LOAN_CATEGORY_LABELS[app.loanCategory]}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#0B2454] tabular-nums">
                      {formatINR(app.requestedAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={app.assignedExecutiveId}
                        onChange={(e) =>
                          assignApplicationExecutive(app.id, e.target.value, 'Ananya Sharma')
                        }
                        className="h-8 px-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
                      >
                        {executives.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-[#475569]">
                      {lender ? lender.name : 'Not Assigned'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusTag status={app.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button size="sm" variant="soft" onClick={() => setSelectedAppId(app.id)}>
                        Review File
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Application Detail Drawer */}
      <Drawer
        open={!!activeApp}
        onClose={() => setSelectedAppId(null)}
        title={activeApp ? `${activeApp.id} — ${activeApp.customerName}` : ''}
        subtitle={
          activeApp
            ? `${LOAN_CATEGORY_LABELS[activeApp.loanCategory]} · Submitted ${activeApp.submittedAt}`
            : ''
        }
        widthClass="max-w-3xl"
      >
        {activeApp && (
          <div className="space-y-6">
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <StatusTag status={activeApp.status} />
                <Select
                  value={activeApp.status}
                  onChange={(e) =>
                    updateApplicationStatus(
                      activeApp.id,
                      e.target.value as ApplicationStage,
                      'Ananya Sharma'
                    )
                  }
                  className="h-8 w-48 text-xs"
                >
                  <option value="Application Submitted">Application Submitted</option>
                  <option value="Initial Verification">Initial Verification</option>
                  <option value="Partner Received">Partner Received</option>
                  <option value="Lender Review">Lender Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Disbursed">Disbursed</option>
                  <option value="Rejected">Rejected</option>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setHandoffLenderId(activeApp.lenderPartnerId ?? lenders[0].id);
                    setHandoffRef(`PRT-${activeApp.id.slice(-5)}`);
                    setHandoffModalOpen(true);
                  }}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Forward to Lender</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setRespAmount(activeApp.requestedAmount);
                    setResponseModalOpen(true);
                  }}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Record Lender Response</span>
                </Button>
              </div>
            </div>

            {/* Customer, Loan & Employment Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <Card className="p-4 space-y-1.5">
                <p className="text-[11px] font-bold text-[#718096]">Customer Overview</p>
                <p className="font-bold text-[#0B2454]">{activeApp.customerName}</p>
                <p className="text-[#475569] tabular-nums">{activeApp.phone}</p>
                <p className="text-[#475569] truncate">{activeApp.email}</p>
                <p className="text-[#718096]">{activeApp.address}</p>
              </Card>

              <Card className="p-4 space-y-1.5">
                <p className="text-[11px] font-bold text-[#718096]">Loan Information</p>
                <p className="font-bold text-[#145CE5] text-base tabular-nums">
                  {formatINR(activeApp.requestedAmount)}
                </p>
                <p className="text-[#475569] tabular-nums">
                  Tenure: {activeApp.preferredTenureYears} Years
                </p>
                <p className="text-[#475569]">Purpose: {activeApp.loanPurpose}</p>
                <p className="text-[11px] text-[#16A36A]">
                  Consent Verified: {activeApp.consentTimestamp}
                </p>
              </Card>

              <Card className="p-4 space-y-1.5">
                <p className="text-[11px] font-bold text-[#718096]">Employment & Obligations</p>
                <p className="font-bold text-[#0B2454]">{activeApp.employmentType}</p>
                <p className="text-[#475569]">{activeApp.employerOrBusiness}</p>
                <p className="text-[#475569] tabular-nums">
                  Income: {formatINR(activeApp.monthlyIncome)}/mo
                </p>
                <p className="text-[#475569] tabular-nums">
                  Existing EMI: {formatINR(activeApp.existingEmi)}/mo
                </p>
              </Card>
            </div>

            {/* Document Verification Checklist */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-[#0B2454] flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-[#145CE5]" />
                <span>Document Verification Checklist</span>
              </h3>
              <div className="border border-[#E2E8F0] rounded-xl divide-y divide-[#F1F5F9]">
                {appDocs.length === 0 ? (
                  <p className="p-4 text-xs text-[#718096]">
                    Standard KYC & Income documents awaiting customer upload.
                  </p>
                ) : (
                  appDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#0B2454]">{doc.name}</p>
                        <p className="text-[11px] text-[#718096]">
                          {doc.fileName ?? 'Awaiting file upload'} · {doc.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusTag status={doc.status} />
                        {doc.status === 'Uploaded' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                verifyDocument(doc.id, 'Verified', 'Ananya Sharma', 'Verified in CRM')
                              }
                              className="p-1.5 rounded-lg bg-emerald-50 text-[#16A36A] hover:bg-emerald-100 cursor-pointer"
                              title="Verify document"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                verifyDocument(
                                  doc.id,
                                  'Re-upload Required',
                                  'Ananya Sharma',
                                  'Please upload clearer scan'
                                )
                              }
                              className="p-1.5 rounded-lg bg-red-50 text-[#DC5252] hover:bg-red-100 cursor-pointer"
                              title="Request re-upload"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Status Timeline */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-[#0B2454]">Application Timeline</h3>
              <div className="border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                {activeApp.timeline.map((t, i) => (
                  <div key={t.stage} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#0B2454]">
                        {i + 1}. {t.stage}
                      </p>
                      <p className="text-[11px] text-[#475569]">{t.note}</p>
                    </div>
                    <span className="text-[11px] text-[#718096] tabular-nums shrink-0">
                      {t.timestamp ?? (t.completed ? 'Done' : 'Pending')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Internal Remarks */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-[#0B2454]">Internal Remarks & Audit History</h3>
              <div className="flex gap-2">
                <Textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add verification note or lender coordination update..."
                />
                <Button
                  onClick={() => {
                    if (!noteInput.trim()) return;
                    addApplicationNote(activeApp.id, 'Ananya Sharma', noteInput.trim());
                    setNoteInput('');
                  }}
                >
                  Save
                </Button>
              </div>
              {activeApp.internalNotes.map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                  <div className="flex justify-between text-[11px] text-[#718096]">
                    <span className="font-semibold text-[#0B2454]">{n.author}</span>
                    <span>{n.createdAt}</span>
                  </div>
                  <p className="text-[#475569] mt-1">{n.text}</p>
                </div>
              ))}
              {appLogs.map((l) => (
                <div key={l.id} className="text-[11px] text-[#718096] flex justify-between py-1 border-t border-[#F1F5F9]">
                  <span>
                    <strong className="text-[#0B2454]">{l.action}:</strong> {l.details}
                  </span>
                  <span className="tabular-nums shrink-0">{l.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Drawer>

      {/* Forward to Lender Modal */}
      <Modal
        open={handoffModalOpen}
        onClose={() => setHandoffModalOpen(false)}
        title="Forward Case to Lender Partner"
        subtitle="Select an authorized bank/NBFC partner and log partner reference ID."
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">
              Lender Partner
            </label>
            <Select value={handoffLenderId} onChange={(e) => setHandoffLenderId(e.target.value)}>
              {lenders
                .filter((l) => l.active)
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.type} · {l.indicativeInterestRange})
                  </option>
                ))}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">
              Partner Reference ID
            </label>
            <Input value={handoffRef} onChange={(e) => setHandoffRef(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setHandoffModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!activeApp) return;
                forwardApplicationToLender(activeApp.id, handoffLenderId, handoffRef, 'Ananya Sharma');
                setHandoffModalOpen(false);
              }}
            >
              Confirm Partner Handoff
            </Button>
          </div>
        </div>
      </Modal>

      {/* Record Lender Response Modal */}
      <Modal
        open={responseModalOpen}
        onClose={() => setResponseModalOpen(false)}
        title="Record Lender Underwriting Response"
        subtitle="Underwriting and sanction decisions are solely owned by the lender partner."
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">Decision</label>
            <Select
              value={respDecision}
              onChange={(e) =>
                setRespDecision(e.target.value as 'Approved' | 'Rejected' | 'Lender Review')
              }
            >
              <option value="Approved">Sanction Approved by Lender</option>
              <option value="Lender Review">Additional Query / Under Review</option>
              <option value="Rejected">Declined by Lender</option>
            </Select>
          </div>
          {respDecision === 'Approved' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                  Sanctioned Amount (₹)
                </label>
                <Input
                  type="number"
                  value={respAmount}
                  onChange={(e) => setRespAmount(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                  Lender Offered ROI
                </label>
                <Input value={respRate} onChange={(e) => setRespRate(e.target.value)} />
              </div>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">
              Lender Remarks / Conditions
            </label>
            <Textarea
              rows={3}
              value={respRemarks}
              onChange={(e) => setRespRemarks(e.target.value)}
              placeholder="Enter sanction conditions or credit remarks..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setResponseModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!activeApp) return;
                recordLenderResponse(
                  activeApp.id,
                  respDecision,
                  respDecision === 'Approved' ? respAmount : undefined,
                  respDecision === 'Approved' ? respRate : undefined,
                  respRemarks
                );
                setResponseModalOpen(false);
              }}
            >
              Save Lender Decision
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
