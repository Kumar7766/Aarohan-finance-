import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  Columns3,
  MessageSquarePlus,
  Plus,
  Search,
  Table2,
} from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { Lead, LeadStatus, LoanCategoryId } from '../../../types/fintech';
import { StatusTag } from '../../ui/StatusTag';
import { Button, Card, Drawer, Input, Modal, Select, Textarea } from '../../ui/primitives';

const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Interested',
  'Documents Pending',
  'Application Submitted',
  'Partner Review',
  'Converted',
  'Closed',
];

export const LeadManagementView: React.FC = () => {
  const {
    leads,
    staff,
    addLead,
    updateLeadStatus,
    assignLeadExecutive,
    addLeadNote,
    convertLeadToApplication,
    addFollowUp,
  } = useAarohan();

  const executives = staff.filter((s) => s.role === 'Loan Executive' || s.role === 'Operations Manager');

  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [followUpDate, setFollowUpDate] = useState('2026-11-28 11:00 AM');
  const [followUpNote, setFollowUpNote] = useState('');

  // New Lead Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCity, setNewCity] = useState('Mumbai');
  const [newCat, setNewCat] = useState<LoanCategoryId>('personal');
  const [newAmt, setNewAmt] = useState(500000);
  const [newIncome, setNewIncome] = useState(80000);
  const [newSource, setNewSource] = useState<Lead['source']>('Website');
  const [newExec, setNewExec] = useState(executives[0]?.id ?? 'st-3');

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const okStatus = statusFilter === 'All' || l.status === statusFilter;
      const okSource = sourceFilter === 'All' || l.source === sourceFilter;
      const okSearch =
        !q ||
        l.id.toLowerCase().includes(q) ||
        l.name.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.phone.includes(q);
      return okStatus && okSource && okSearch;
    });
  }, [leads, search, statusFilter, sourceFilter]);

  const activeLead = selectedLead ? leads.find((l) => l.id === selectedLead.id) ?? null : null;

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    addLead({
      name: newName.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim() || 'customer@example.in',
      city: newCity.trim(),
      loanCategory: newCat,
      requestedAmount: newAmt,
      monthlyIncome: newIncome,
      employmentType: 'Salaried',
      source: newSource,
      status: 'New',
      assignedExecutiveId: newExec,
      nextFollowUp: '2026-11-28 11:00',
    });
    setAddModalOpen(false);
    setNewName('');
    setNewPhone('');
    setNewEmail('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Lead Management</h1>
          <p className="text-xs text-[#718096]">
            Capture enquiries, assign loan executives, schedule follow-ups, and convert qualified files.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex p-1 bg-white border border-[#E2E8F0] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'table' ? 'bg-[#0B2454] text-white' : 'text-[#475569]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'kanban' ? 'bg-[#0B2454] text-white' : 'text-[#475569]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
          </div>
          <Button onClick={() => setAddModalOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Add New Lead</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#718096] absolute left-3 top-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search lead ID, customer name, city, phone..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="All">All Lead Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="w-44"
        >
          <option value="All">All Sources</option>
          <option value="Mobile App">Mobile App</option>
          <option value="Website">Website</option>
          <option value="Partner Referral">Partner Referral</option>
          <option value="Campaign">Campaign</option>
          <option value="Walk-in">Walk-in</option>
        </Select>
      </Card>

      {viewMode === 'table' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                  <th className="py-3 px-4">Lead ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Loan Product</th>
                  <th className="py-3 px-4 text-right">Requirement</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Assigned Executive</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {filteredLeads.map((lead) => (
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
                    <td className="py-3 px-4 text-right font-semibold text-[#0B2454] tabular-nums">
                      {formatINR(lead.requestedAmount)}
                    </td>
                    <td className="py-3 px-4 text-[#475569]">{lead.source}</td>
                    <td className="py-3 px-4">
                      <select
                        value={lead.assignedExecutiveId}
                        onChange={(e) => assignLeadExecutive(lead.id, e.target.value)}
                        className="h-8 px-2 text-xs border border-[#E2E8F0] rounded-lg bg-white text-[#14213D]"
                      >
                        {executives.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                        className="h-8 px-2 text-xs font-medium border border-[#E2E8F0] rounded-lg bg-white text-[#0B2454]"
                      >
                        {LEAD_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(lead)}
                        className="text-xs font-semibold text-[#145CE5] hover:underline cursor-pointer"
                      >
                        Open Lead
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-3">
          {LEAD_STATUSES.map((status) => {
            const colLeads = filteredLeads.filter((l) => l.status === status);
            return (
              <div
                key={status}
                className="w-72 shrink-0 bg-[#EEF2F9] border border-[#E2E8F0] rounded-xl p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[#0B2454]">{status}</span>
                  <span className="text-xs font-semibold text-[#718096] tabular-nums">
                    {colLeads.length}
                  </span>
                </div>
                {colLeads.map((lead) => (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2 hover:border-[#145CE5] cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#718096]">
                      <span className="font-mono tabular-nums">{lead.id}</span>
                      <span>{lead.source}</span>
                    </div>
                    <p className="text-xs font-bold text-[#0B2454]">{lead.name}</p>
                    <p className="text-[11px] text-[#475569] tabular-nums">
                      {LOAN_CATEGORY_LABELS[lead.loanCategory]} · {formatINR(lead.requestedAmount)}
                    </p>
                  </div>
                ))}
                {colLeads.length === 0 && (
                  <p className="text-[11px] text-[#718096] text-center py-6">No leads</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Lead Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Lead"
        subtitle="Create a new customer enquiry and assign a loan executive."
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Full Name</label>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Phone</label>
              <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+91 98..." required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Email</label>
              <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">City</label>
              <Input value={newCity} onChange={(e) => setNewCity(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Loan Category</label>
              <Select value={newCat} onChange={(e) => setNewCat(e.target.value as LoanCategoryId)}>
                {Object.entries(LOAN_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Amount (₹)</label>
              <Input
                type="number"
                value={newAmt}
                onChange={(e) => setNewAmt(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Monthly Income</label>
              <Input
                type="number"
                value={newIncome}
                onChange={(e) => setNewIncome(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Lead Source</label>
              <Select value={newSource} onChange={(e) => setNewSource(e.target.value as Lead['source'])}>
                <option value="Website">Website</option>
                <option value="Mobile App">Mobile App</option>
                <option value="Partner Referral">Partner Referral</option>
                <option value="Campaign">Campaign</option>
                <option value="Walk-in">Walk-in</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Assign Executive</label>
              <Select value={newExec} onChange={(e) => setNewExec(e.target.value)}>
                {executives.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Lead</Button>
          </div>
        </form>
      </Modal>

      {/* Lead Detail Drawer */}
      <Drawer
        open={!!activeLead}
        onClose={() => setSelectedLead(null)}
        title={activeLead ? `${activeLead.name} (${activeLead.id})` : ''}
        subtitle={activeLead ? `${LOAN_CATEGORY_LABELS[activeLead.loanCategory]} · ${activeLead.source}` : ''}
      >
        {activeLead && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <StatusTag status={activeLead.status} />
              {activeLead.status !== 'Converted' && (
                <Button
                  size="sm"
                  onClick={() => {
                    convertLeadToApplication(activeLead.id);
                    setSelectedLead(null);
                  }}
                >
                  <span>Convert to Application</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[#718096]">Phone & Email</p>
                <p className="font-semibold text-[#0B2454] mt-0.5 tabular-nums">{activeLead.phone}</p>
                <p className="text-[#475569]">{activeLead.email}</p>
              </div>
              <div>
                <p className="text-[#718096]">Requirement & Income</p>
                <p className="font-bold text-[#145CE5] mt-0.5 tabular-nums">
                  {formatINR(activeLead.requestedAmount)}
                </p>
                <p className="text-[#475569] tabular-nums">
                  Income: {formatINR(activeLead.monthlyIncome)}/mo
                </p>
              </div>
            </div>

            {/* Schedule Follow-up */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <p className="text-xs font-bold text-[#0B2454] flex items-center gap-1.5">
                <CalendarPlus className="w-4 h-4 text-[#145CE5]" />
                <span>Schedule Follow-up</span>
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="text-xs h-9"
                />
                <Input
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  placeholder="Call objective..."
                  className="text-xs h-9"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  addFollowUp({
                    customerName: activeLead.name,
                    phone: activeLead.phone,
                    relatedId: activeLead.id,
                    relatedType: 'Lead',
                    assignedExecutiveId: activeLead.assignedExecutiveId,
                    scheduledAt: followUpDate,
                    bucket: 'Upcoming',
                    notes: followUpNote || 'Customer follow-up call',
                  });
                  setFollowUpNote('');
                }}
              >
                Add to Follow-up Queue
              </Button>
            </div>

            {/* Internal Notes */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-[#0B2454] flex items-center gap-1.5">
                <MessageSquarePlus className="w-4 h-4 text-[#145CE5]" />
                <span>Communication & Internal Notes</span>
              </p>
              <div className="flex gap-2">
                <Textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Record customer conversation or internal note..."
                />
              </div>
              <Button
                size="sm"
                onClick={() => {
                  if (!noteInput.trim()) return;
                  addLeadNote(activeLead.id, 'Ananya Sharma', noteInput.trim());
                  setNoteInput('');
                }}
              >
                Save Note
              </Button>

              <div className="space-y-2 pt-2">
                {activeLead.notes.map((n) => (
                  <div key={n.id} className="p-3 rounded-xl border border-[#E2E8F0] text-xs">
                    <div className="flex justify-between text-[11px] text-[#718096]">
                      <span className="font-semibold text-[#0B2454]">{n.author}</span>
                      <span>{n.createdAt}</span>
                    </div>
                    <p className="text-[#475569] mt-1">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
