import React, { useState } from 'react';
import { Building2, Edit3, Mail, Phone, Plus, Power, Send } from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { LenderPartner, LoanCategoryId } from '../../../types/fintech';
import { StatusTag } from '../../ui/StatusTag';
import { Button, Card, Drawer, Input, Modal, Select } from '../../ui/primitives';

type LenderTab =
  | 'Overview'
  | 'Loan Products'
  | 'Applications'
  | 'Responses'
  | 'Commission Records'
  | 'Activity History';

export const LenderPartnersView: React.FC = () => {
  const {
    lenders,
    applications,
    commissions,
    auditLogs,
    addLender,
    updateLender,
    toggleLenderActive,
    forwardApplicationToLender,
  } = useAarohan();

  const [selectedLender, setSelectedLender] = useState<LenderPartner | null>(null);
  const [tab, setTab] = useState<LenderTab>('Overview');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLender, setEditingLender] = useState<LenderPartner | null>(null);

  // Handoff interface inside lender view
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [targetLenderId, setTargetLenderId] = useState(lenders[0]?.id ?? 'lnd-hdfc');
  const [targetAppId, setTargetAppId] = useState(applications[0]?.id ?? '');
  const [partnerRefCode, setPartnerRefCode] = useState('PRT-HANDOFF-2026-101');

  // Form fields
  const [name, setName] = useState('');
  const [type, setType] = useState<LenderPartner['type']>('Private Bank');
  const [partnerCode, setPartnerCode] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [rateRange, setRateRange] = useState('9.00% – 15.00% p.a.');
  const [feeInfo, setFeeInfo] = useState('1.00% + GST');
  const [commissionPct, setCommissionPct] = useState(1.5);

  const openAddModal = () => {
    setEditingLender(null);
    setName('');
    setType('Private Bank');
    setPartnerCode(`PRT-NEW-${Math.floor(10 + Math.random() * 89)}`);
    setContactPerson('');
    setContactEmail('');
    setContactPhone('');
    setModalOpen(true);
  };

  const openEditModal = (l: LenderPartner) => {
    setEditingLender(l);
    setName(l.name);
    setType(l.type);
    setPartnerCode(l.partnerCode);
    setContactPerson(l.contactPerson);
    setContactEmail(l.contactEmail);
    setContactPhone(l.contactPhone);
    setRateRange(l.indicativeInterestRange);
    setFeeInfo(l.processingFeeInfo);
    setCommissionPct(l.commissionRatePct);
    setModalOpen(true);
  };

  const handleSaveLender = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingLender) {
      updateLender({
        ...editingLender,
        name,
        type,
        partnerCode,
        contactPerson,
        contactEmail,
        contactPhone,
        indicativeInterestRange: rateRange,
        processingFeeInfo: feeInfo,
        commissionRatePct: commissionPct,
      });
    } else {
      addLender({
        name,
        type,
        partnerCode,
        active: true,
        contactPerson,
        contactEmail,
        contactPhone,
        supportedCategories: ['personal', 'home', 'business'],
        indicativeInterestRange: rateRange,
        processingFeeInfo: feeInfo,
        minCibil: 700,
        minMonthlyIncome: 25000,
        avgTurnaroundDays: 3,
        commissionRatePct: commissionPct,
        approvalRatePct: 65,
      });
    }
    setModalOpen(false);
  };

  const activeProfile = selectedLender
    ? lenders.find((l) => l.id === selectedLender.id) ?? null
    : null;

  const lenderApps = activeProfile
    ? applications.filter((a) => a.lenderPartnerId === activeProfile.id)
    : [];
  const lenderCommissions = activeProfile
    ? commissions.filter((c) => c.lenderPartnerId === activeProfile.id)
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Lender Partner Management</h1>
          <p className="text-xs text-[#718096]">
            Manage authorized RBI-regulated banks & NBFC partners, eligibility benchmarks, and application handoffs.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" onClick={() => setAssignModalOpen(true)}>
            <Send className="w-4 h-4" />
            <span>Assign Application to Lender</span>
          </Button>
          <Button onClick={openAddModal}>
            <Plus className="w-4 h-4" />
            <span>Add Lender</span>
          </Button>
        </div>
      </div>

      {/* Lender Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {lenders.map((lender) => {
          const count = applications.filter((a) => a.lenderPartnerId === lender.id).length;
          return (
            <Card key={lender.id} className="p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-[#145CE5]" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-[#0B2454]">{lender.name}</h2>
                      <p className="text-[11px] text-[#718096] tabular-nums">
                        {lender.type} · {lender.partnerCode}
                      </p>
                    </div>
                  </div>
                  <StatusTag status={lender.active ? 'Active' : 'Inactive'} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#F1F5F9]">
                  <div>
                    <p className="text-[10px] text-[#718096]">Indicative Rate</p>
                    <p className="font-semibold text-[#0B2454] tabular-nums mt-0.5">
                      {lender.indicativeInterestRange}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#718096]">Forwarded Cases</p>
                    <p className="font-bold text-[#145CE5] tabular-nums mt-0.5">{count} active</p>
                  </div>
                </div>

                <p className="text-[11px] text-[#475569]">
                  Products:{' '}
                  {lender.supportedCategories
                    .map((c: LoanCategoryId) => LOAN_CATEGORY_LABELS[c].replace(' Loan', ''))
                    .join(', ')}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F1F5F9]">
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => {
                    setSelectedLender(lender);
                    setTab('Overview');
                  }}
                >
                  Open Profile
                </Button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(lender)}
                    aria-label="Edit lender"
                    className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:text-[#0B2454] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLenderActive(lender.id)}
                    aria-label="Toggle active status"
                    className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:text-[#145CE5] cursor-pointer"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 6-Tab Lender Profile Drawer */}
      <Drawer
        open={!!activeProfile}
        onClose={() => setSelectedLender(null)}
        title={activeProfile ? activeProfile.name : ''}
        subtitle={activeProfile ? `${activeProfile.type} · Partner ID: ${activeProfile.partnerCode}` : ''}
        widthClass="max-w-3xl"
      >
        {activeProfile && (
          <div className="space-y-5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#E2E8F0]">
              {(
                [
                  'Overview',
                  'Loan Products',
                  'Applications',
                  'Responses',
                  'Commission Records',
                  'Activity History',
                ] as LenderTab[]
              ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === t ? 'bg-[#0B2454] text-white' : 'text-[#475569] hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === 'Overview' && (
              <div className="grid grid-cols-2 gap-4 text-xs">
                <Card className="p-4 space-y-2">
                  <p className="font-bold text-[#0B2454]">Relationship Contact</p>
                  <p className="text-[#14213D] font-semibold">{activeProfile.contactPerson}</p>
                  <p className="text-[#475569] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#145CE5]" />
                    <span>{activeProfile.contactEmail}</span>
                  </p>
                  <p className="text-[#475569] flex items-center gap-1.5 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-[#145CE5]" />
                    <span>{activeProfile.contactPhone}</span>
                  </p>
                </Card>
                <Card className="p-4 space-y-2">
                  <p className="font-bold text-[#0B2454]">Underwriting Benchmarks</p>
                  <p className="text-[#475569] tabular-nums">
                    Minimum CIBIL Benchmark: {activeProfile.minCibil}
                  </p>
                  <p className="text-[#475569] tabular-nums">
                    Min Monthly Income: {formatINR(activeProfile.minMonthlyIncome)}
                  </p>
                  <p className="text-[#475569] tabular-nums">
                    Avg Turnaround: {activeProfile.avgTurnaroundDays} Working Days
                  </p>
                  <p className="text-[#475569] tabular-nums">
                    Processing Fee: {activeProfile.processingFeeInfo}
                  </p>
                </Card>
              </div>
            )}

            {tab === 'Loan Products' && (
              <div className="space-y-2.5">
                {activeProfile.supportedCategories.map((c) => (
                  <Card key={c} className="p-4 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#0B2454]">{LOAN_CATEGORY_LABELS[c]}</p>
                      <p className="text-[#718096] mt-0.5 tabular-nums">
                        Lender Supplied ROI: {activeProfile.indicativeInterestRange}
                      </p>
                    </div>
                    <span className="font-semibold text-[#145CE5] tabular-nums">
                      Payout: {activeProfile.commissionRatePct}%
                    </span>
                  </Card>
                ))}
              </div>
            )}

            {tab === 'Applications' && (
              <div className="space-y-2.5">
                {lenderApps.length === 0 ? (
                  <p className="text-xs text-[#718096]">No active files forwarded to this partner yet.</p>
                ) : (
                  lenderApps.map((a) => (
                    <Card key={a.id} className="p-4 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-mono font-bold text-[#0B2454] tabular-nums">
                          {a.id} · {a.customerName}
                        </p>
                        <p className="text-[#718096] mt-0.5 tabular-nums">
                          {LOAN_CATEGORY_LABELS[a.loanCategory]} · {formatINR(a.requestedAmount)} · Ref:{' '}
                          {a.lenderReferenceId ?? 'Pending'}
                        </p>
                      </div>
                      <StatusTag status={a.status} />
                    </Card>
                  ))
                )}
              </div>
            )}

            {tab === 'Responses' && (
              <div className="space-y-2.5">
                {lenderApps.map((a) => (
                  <Card key={a.id} className="p-4 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-[#0B2454]">
                        {a.id} ({a.customerName})
                      </span>
                      <StatusTag status={a.status} />
                    </div>
                    <p className="text-[#475569]">
                      {a.lenderRemarks ?? 'Under credit assessment by partner desk.'}
                    </p>
                  </Card>
                ))}
              </div>
            )}

            {tab === 'Commission Records' && (
              <div className="space-y-2.5">
                {lenderCommissions.length === 0 ? (
                  <p className="text-xs text-[#718096]">No commission payouts logged for this lender.</p>
                ) : (
                  lenderCommissions.map((c) => (
                    <Card key={c.id} className="p-4 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-[#0B2454] tabular-nums">
                          {c.id} · {c.applicationId}
                        </p>
                        <p className="text-[#718096] tabular-nums">
                          Disbursed: {formatINR(c.disbursementAmount)} ({c.commissionPct}%)
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#16A36A] tabular-nums">
                          {formatINR(c.commissionAmount)}
                        </p>
                        <StatusTag status={c.status} className="mt-1" />
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}

            {tab === 'Activity History' && (
              <div className="space-y-2">
                {auditLogs.slice(0, 6).map((l) => (
                  <div key={l.id} className="p-3 rounded-xl border border-[#E2E8F0] text-xs">
                    <div className="flex justify-between text-[11px] text-[#718096]">
                      <span className="font-semibold text-[#0B2454]">{l.action}</span>
                      <span className="tabular-nums">{l.timestamp}</span>
                    </div>
                    <p className="text-[#475569] mt-1">{l.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Add/Edit Lender Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLender ? `Edit ${editingLender.name}` : 'Add Lender Partner'}
      >
        <form onSubmit={handleSaveLender} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Institution Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Lender Type</label>
              <Select value={type} onChange={(e) => setType(e.target.value as LenderPartner['type'])}>
                <option value="Private Bank">Private Bank</option>
                <option value="Public Sector Bank">Public Sector Bank</option>
                <option value="NBFC">NBFC</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Partner Code</label>
              <Input value={partnerCode} onChange={(e) => setPartnerCode(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Contact Person</label>
              <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Contact Email</label>
              <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Contact Phone</label>
              <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Indicative ROI</label>
              <Input value={rateRange} onChange={(e) => setRateRange(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Processing Fee</label>
              <Input value={feeInfo} onChange={(e) => setFeeInfo(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Commission %</label>
              <Input
                type="number"
                step="0.1"
                value={commissionPct}
                onChange={(e) => setCommissionPct(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Partner</Button>
          </div>
        </form>
      </Modal>

      {/* Assign Application to Lender Modal */}
      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Lender Application Handoff"
        subtitle="Forward a verified loan application to an active lender partner."
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">
              Select Application
            </label>
            <Select value={targetAppId} onChange={(e) => setTargetAppId(e.target.value)}>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} — {a.customerName} ({LOAN_CATEGORY_LABELS[a.loanCategory]} · {formatINR(a.requestedAmount)})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">
              Select Lender Partner
            </label>
            <Select value={targetLenderId} onChange={(e) => setTargetLenderId(e.target.value)}>
              {lenders
                .filter((l) => l.active)
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.partnerCode})
                  </option>
                ))}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">
              Partner Handoff Reference
            </label>
            <Input value={partnerRefCode} onChange={(e) => setPartnerRefCode(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                forwardApplicationToLender(targetAppId, targetLenderId, partnerRefCode, 'Ananya Sharma');
                setAssignModalOpen(false);
              }}
            >
              Record Handoff
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
