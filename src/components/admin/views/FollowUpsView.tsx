import React, { useState } from 'react';
import { BellRing, Calendar, CheckCircle2, List, Plus } from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { FollowUpItem } from '../../../types/fintech';
import { StatusTag } from '../../ui/StatusTag';
import { Button, Card, Input, Modal, Select, Textarea } from '../../ui/primitives';

export const FollowUpsView: React.FC = () => {
  const { followUps, staff, addFollowUp, toggleFollowUpComplete } = useAarohan();
  const [bucket, setBucket] = useState<'All' | 'Today' | 'Upcoming' | 'Overdue'>('All');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [modalOpen, setModalOpen] = useState(false);

  const [custName, setCustName] = useState('');
  const [phone, setPhone] = useState('');
  const [relId, setRelId] = useState('ARF-2026-00124');
  const [execId, setExecId] = useState('st-3');
  const [schedAt, setSchedAt] = useState('2026-11-27 04:30 PM');
  const [newBucket, setNewBucket] = useState<FollowUpItem['bucket']>('Today');
  const [notes, setNotes] = useState('');

  const overdueCount = followUps.filter((f) => f.bucket === 'Overdue' && !f.completed).length;
  const todayCount = followUps.filter((f) => f.bucket === 'Today' && !f.completed).length;

  const filtered = followUps.filter((f) => (bucket === 'All' ? true : f.bucket === bucket));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;
    addFollowUp({
      customerName: custName.trim(),
      phone: phone.trim() || '+91 98200 00000',
      relatedId: relId.trim(),
      relatedType: relId.startsWith('LD') ? 'Lead' : 'Application',
      assignedExecutiveId: execId,
      scheduledAt: schedAt,
      bucket: newBucket,
      notes: notes.trim() || 'Scheduled customer call',
    });
    setModalOpen(false);
    setCustName('');
    setNotes('');
  };

  const calendarDays = [
    { day: '25 Nov', label: 'Overdue', items: followUps.filter((f) => f.scheduledAt.includes('25')) },
    { day: '26 Nov', label: 'Yesterday', items: followUps.filter((f) => f.scheduledAt.includes('26')) },
    { day: '27 Nov', label: 'Today', items: followUps.filter((f) => f.scheduledAt.includes('27')) },
    { day: '28 Nov', label: 'Tomorrow', items: followUps.filter((f) => f.scheduledAt.includes('28')) },
    { day: '29 Nov', label: 'Upcoming', items: followUps.filter((f) => f.scheduledAt.includes('29')) },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Follow-up Management</h1>
          <p className="text-xs text-[#718096]">
            Track scheduled customer calls, pending document reminders, and overdue tasks.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex p-1 bg-white border border-[#E2E8F0] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'list' ? 'bg-[#0B2454] text-white' : 'text-[#475569]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'calendar' ? 'bg-[#0B2454] text-white' : 'text-[#475569]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Schedule Follow-up</span>
          </Button>
        </div>
      </div>

      {/* Reminder Banner & Bucket Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-white border border-[#E2E8F0] rounded-xl">
          {(['All', 'Today', 'Upcoming', 'Overdue'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBucket(b)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                bucket === b ? 'bg-[#0B2454] text-white' : 'text-[#475569] hover:text-[#0B2454]'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#145CE5] font-semibold">
            <BellRing className="w-4 h-4" />
            <span>{todayCount} due today</span>
          </span>
          {overdueCount > 0 && (
            <StatusTag status={`${overdueCount} Overdue`} tone="danger" />
          )}
        </div>
      </div>

      {viewMode === 'list' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Reference ID</th>
                  <th className="py-3 px-4">Assigned Executive</th>
                  <th className="py-3 px-4">Scheduled At</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4">Bucket</th>
                  <th className="py-3 px-4 text-right">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {filtered.map((fu) => {
                  const exec = staff.find((s) => s.id === fu.assignedExecutiveId);
                  return (
                    <tr key={fu.id} className={fu.completed ? 'bg-slate-50/70 opacity-75' : ''}>
                      <td className="py-3 px-4 font-semibold text-[#0B2454]">{fu.customerName}</td>
                      <td className="py-3 px-4 tabular-nums text-[#475569]">{fu.phone}</td>
                      <td className="py-3 px-4 font-mono text-[#145CE5] tabular-nums">
                        {fu.relatedId}
                      </td>
                      <td className="py-3 px-4 text-[#475569]">{exec?.name}</td>
                      <td className="py-3 px-4 tabular-nums text-[#0B2454]">{fu.scheduledAt}</td>
                      <td className="py-3 px-4 text-[#475569] max-w-xs truncate">{fu.notes}</td>
                      <td className="py-3 px-4">
                        <StatusTag status={fu.completed ? 'Completed' : fu.bucket} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => toggleFollowUpComplete(fu.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            fu.completed
                              ? 'bg-emerald-50 text-[#16A36A]'
                              : 'bg-[#EAF2FF] text-[#145CE5] hover:bg-[#D7E6FF]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{fu.completed ? 'Done' : 'Mark Complete'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {calendarDays.map((col) => (
            <Card key={col.day} className="p-3.5 space-y-3 bg-[#F8FAFC]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
                <span className="text-xs font-bold text-[#0B2454] tabular-nums">{col.day}</span>
                <span className="text-[11px] text-[#718096]">{col.label}</span>
              </div>
              <div className="space-y-2">
                {col.items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0B2454]">{item.customerName}</span>
                      <StatusTag status={item.completed ? 'Done' : item.bucket} showIcon={false} />
                    </div>
                    <p className="text-[11px] text-[#718096] tabular-nums">{item.scheduledAt}</p>
                    <p className="text-[11px] text-[#475569]">{item.notes}</p>
                    <button
                      type="button"
                      onClick={() => toggleFollowUpComplete(item.id)}
                      className="text-[11px] font-semibold text-[#145CE5] hover:underline cursor-pointer"
                    >
                      {item.completed ? 'Reopen' : 'Mark Completed'}
                    </button>
                  </div>
                ))}
                {col.items.length === 0 && (
                  <p className="text-[11px] text-[#718096] py-6 text-center">No reminders</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Follow-up">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Customer Name</label>
              <Input value={custName} onChange={(e) => setCustName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Phone Number</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Lead / App ID</label>
              <Input value={relId} onChange={(e) => setRelId(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Executive</label>
              <Select value={execId} onChange={(e) => setExecId(e.target.value)}>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Date & Time</label>
              <Input value={schedAt} onChange={(e) => setSchedAt(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Bucket</label>
              <Select
                value={newBucket}
                onChange={(e) => setNewBucket(e.target.value as FollowUpItem['bucket'])}
              >
                <option value="Today">Today</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Overdue">Overdue</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">Follow-up Notes</label>
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Reminder</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
