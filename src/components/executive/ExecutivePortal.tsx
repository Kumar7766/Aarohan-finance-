import React, { useRef, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  FileCheck,
  MessageSquarePlus,
  PhoneCall,
  Send,
  ShieldAlert,
  UploadCloud,
} from 'lucide-react';
import { useAarohan } from '../../context/AarohanContext';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../lib/utils';
import { ApplicationStage, LeadStatus } from '../../types/fintech';
import { StatusTag } from '../ui/StatusTag';
import { Button, Card, Input, Modal, Select, Textarea } from '../ui/primitives';
import { toast } from 'sonner';

export const ExecutivePortal: React.FC = () => {
  const {
    staff,
    leads,
    applications,
    followUps,
    documents,
    updateLeadStatus,
    addLeadNote,
    updateApplicationStatus,
    addFollowUp,
    toggleFollowUpComplete,
    uploadDocument,
  } = useAarohan();

  const executives = staff.filter((s) => s.role === 'Loan Executive');
  const [activeExecId, setActiveExecId] = useState<string>(executives[0]?.id ?? 'st-3');
  const [activeTab, setActiveTab] = useState<'leads' | 'applications' | 'followups' | 'documents'>(
    'leads'
  );
  const [noteModalLeadId, setNoteModalLeadId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [followModalCustomer, setFollowModalCustomer] = useState<{
    name: string;
    phone: string;
    id: string;
  } | null>(null);
  const [followWhen, setFollowWhen] = useState('2026-11-28 11:30 AM');
  const [followNote, setFollowNote] = useState('');
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeExec = staff.find((s) => s.id === activeExecId) ?? executives[0];

  // Role-restricted scope: Executive sees ONLY records assigned to them
  const myLeads = leads.filter((l) => l.assignedExecutiveId === activeExecId);
  const myApps = applications.filter((a) => a.assignedExecutiveId === activeExecId);
  const myFollowUps = followUps.filter((f) => f.assignedExecutiveId === activeExecId);
  const myAppIds = new Set(myApps.map((a) => a.id));
  const myPendingDocs = documents.filter(
    (d) => myAppIds.has(d.applicationId) && d.status !== 'Verified'
  );
  const completedCases = myApps.filter(
    (a) => a.status === 'Approved' || a.status === 'Disbursed'
  ).length;

  const summaryCards = [
    { label: 'My Assigned Leads', value: myLeads.length, onClick: () => setActiveTab('leads') },
    { label: 'Active Applications', value: myApps.length, onClick: () => setActiveTab('applications') },
    {
      label: 'Pending Follow-ups',
      value: myFollowUps.filter((f) => !f.completed).length,
      onClick: () => setActiveTab('followups'),
    },
    { label: 'Documents Pending', value: myPendingDocs.length, onClick: () => setActiveTab('documents') },
    { label: 'Completed Cases', value: completedCases, onClick: () => setActiveTab('applications') },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file || !uploadTargetId) return;
          uploadDocument(
            uploadTargetId,
            file.name,
            file.type.startsWith('image/') ? 'image' : 'pdf',
            URL.createObjectURL(file)
          );
          e.target.value = '';
          setUploadTargetId(null);
        }}
      />

      {/* Header & Role Scope Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#145CE5]">Loan Executive / Employee Portal</p>
          <h1 className="text-xl font-bold text-[#0B2454] mt-0.5">
            Welcome, {activeExec?.name} ({activeExec?.branch})
          </h1>
          <p className="text-xs text-[#718096] mt-1 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#145CE5]" />
            <span>
              Role-Restricted View: Showing only leads, applications, and follow-ups assigned to your profile.
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-xs font-medium text-[#718096]">Active Executive:</span>
          <Select
            value={activeExecId}
            onChange={(e) => setActiveExecId(e.target.value)}
            className="w-48 h-9 text-xs"
          >
            {executives.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.branch})
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* 5 Executive KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {summaryCards.map((c) => (
          <Card
            key={c.label}
            onClick={c.onClick}
            className="p-4 hover:border-[#145CE5] transition-colors cursor-pointer"
          >
            <p className="text-[11px] font-medium text-[#718096]">{c.label}</p>
            <p className="text-2xl font-bold text-[#0B2454] tabular-nums mt-1.5">{c.value}</p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-white border border-[#E2E8F0] rounded-xl w-fit">
        {[
          { id: 'leads', label: `Assigned Leads (${myLeads.length})` },
          { id: 'applications', label: `Applications (${myApps.length})` },
          { id: 'followups', label: `Follow-up Tasks (${myFollowUps.length})` },
          { id: 'documents', label: `Document Queue (${myPendingDocs.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === t.id ? 'bg-[#0B2454] text-white' : 'text-[#475569] hover:text-[#0B2454]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'leads' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                  <th className="py-3 px-4">Lead ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Executive Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {myLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#0B2454] tabular-nums">
                      {lead.id}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#14213D]">{lead.name}</p>
                      <p className="text-[11px] text-[#718096] tabular-nums">
                        {lead.phone} · {lead.city}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#475569]">
                      {LOAN_CATEGORY_LABELS[lead.loanCategory]}
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums">
                      {formatINR(lead.requestedAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                        className="h-8 px-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Interested">Interested</option>
                        <option value="Documents Pending">Documents Pending</option>
                        <option value="Application Submitted">Application Submitted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toast.success(`Dialing ${lead.name} (${lead.phone})`)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#EAF2FF] text-[#145CE5] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Call</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setNoteModalLeadId(lead.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-[#0B2454] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          <span>Note</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFollowModalCustomer({
                              name: lead.name,
                              phone: lead.phone,
                              id: lead.id,
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-[#0B2454] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Follow-up</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'applications' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myApps.map((app) => (
            <Card key={app.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#718096] tabular-nums">{app.id}</span>
                  <h2 className="text-base font-bold text-[#0B2454]">{app.customerName}</h2>
                  <p className="text-xs text-[#475569] tabular-nums">
                    {LOAN_CATEGORY_LABELS[app.loanCategory]} · {formatINR(app.requestedAmount)}
                  </p>
                </div>
                <StatusTag status={app.status} />
              </div>
              <p className="text-xs text-[#718096]">{app.nextActionRequired}</p>
              <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2">
                <Select
                  value={app.status}
                  onChange={(e) =>
                    updateApplicationStatus(
                      app.id,
                      e.target.value as ApplicationStage,
                      activeExec?.name ?? 'Executive'
                    )
                  }
                  className="h-8 w-44 text-xs"
                >
                  <option value="Application Submitted">Application Submitted</option>
                  <option value="Initial Verification">Initial Verification</option>
                  <option value="Partner Received">Partner Received</option>
                </Select>
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() =>
                    updateApplicationStatus(
                      app.id,
                      'Initial Verification',
                      activeExec?.name ?? 'Executive',
                      'Submitted by Loan Executive for Operations & Partner Review.'
                    )
                  }
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit for Review</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'followups' && (
        <Card className="divide-y divide-[#F1F5F9]">
          {myFollowUps.map((f) => (
            <div key={f.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-[#0B2454]">
                  {f.customerName} · <span className="font-mono text-[#145CE5]">{f.relatedId}</span>
                </p>
                <p className="text-[#475569] mt-0.5">{f.notes}</p>
                <p className="text-[11px] text-[#718096] tabular-nums mt-0.5">
                  Due: {f.scheduledAt} · {f.phone}
                </p>
              </div>
              <Button
                size="sm"
                variant={f.completed ? 'outline' : 'primary'}
                onClick={() => toggleFollowUpComplete(f.id)}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{f.completed ? 'Completed' : 'Complete Task'}</span>
              </Button>
            </div>
          ))}
        </Card>
      )}

      {activeTab === 'documents' && (
        <Card className="divide-y divide-[#F1F5F9]">
          {myPendingDocs.length === 0 ? (
            <p className="p-6 text-xs text-[#718096]">No pending documents for your assigned cases.</p>
          ) : (
            myPendingDocs.map((doc) => (
              <div key={doc.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#EAF2FF] flex items-center justify-center">
                    <FileCheck className="w-4 h-4 text-[#145CE5]" />
                  </div>
                  <div>
                    <p className="font-bold text-[#0B2454]">{doc.name}</p>
                    <p className="text-[11px] text-[#718096] tabular-nums">
                      {doc.applicationId} · {doc.fileName ?? 'Not uploaded yet'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusTag status={doc.status} />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setUploadTargetId(doc.id);
                      fileRef.current?.click();
                    }}
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload Permitted Doc</span>
                  </Button>
                </div>
              </div>
            ))
          )}
        </Card>
      )}

      {/* Note Modal */}
      <Modal
        open={!!noteModalLeadId}
        onClose={() => setNoteModalLeadId(null)}
        title="Add Customer Note"
      >
        <div className="space-y-4">
          <Textarea
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Record call summary or customer preference..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setNoteModalLeadId(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (noteModalLeadId && noteText.trim()) {
                  addLeadNote(noteModalLeadId, activeExec?.name ?? 'Executive', noteText.trim());
                }
                setNoteText('');
                setNoteModalLeadId(null);
              }}
            >
              Save Note
            </Button>
          </div>
        </div>
      </Modal>

      {/* Schedule Follow-up Modal */}
      <Modal
        open={!!followModalCustomer}
        onClose={() => setFollowModalCustomer(null)}
        title={`Schedule Follow-up — ${followModalCustomer?.name ?? ''}`}
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">Date & Time</label>
            <Input value={followWhen} onChange={(e) => setFollowWhen(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">Task Note</label>
            <Textarea rows={2} value={followNote} onChange={(e) => setFollowNote(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setFollowModalCustomer(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (followModalCustomer) {
                  addFollowUp({
                    customerName: followModalCustomer.name,
                    phone: followModalCustomer.phone,
                    relatedId: followModalCustomer.id,
                    relatedType: 'Lead',
                    assignedExecutiveId: activeExecId,
                    scheduledAt: followWhen,
                    bucket: 'Upcoming',
                    notes: followNote || 'Customer follow-up call',
                  });
                }
                setFollowNote('');
                setFollowModalCustomer(null);
              }}
            >
              Schedule Task
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
