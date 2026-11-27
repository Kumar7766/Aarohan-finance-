import React, { useState } from 'react';
import { Plus, Power, UserCheck } from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { StaffMember } from '../../../types/fintech';
import { StatusTag } from '../../ui/StatusTag';
import { Button, Card, Input, Modal, Select } from '../../ui/primitives';

export const StaffManagementView: React.FC = () => {
  const { staff, leads, applications, addStaffMember, toggleStaffActive } = useAarohan();
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<StaffMember['role']>('Loan Executive');
  const [branch, setBranch] = useState('Mumbai HQ');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addStaffMember({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '+91 98200 12345',
      role,
      branch,
      active: true,
    });
    setModalOpen(false);
    setName('');
    setEmail('');
    setPhone('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Staff & Executive Management</h1>
          <p className="text-xs text-[#718096]">
            Manage internal team members, branch assignments, and operational caseloads.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Branch</th>
                <th className="py-3 px-4 text-right">Assigned Leads</th>
                <th className="py-3 px-4 text-right">Active Files</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {staff.map((member) => {
                const leadCount = leads.filter((l) => l.assignedExecutiveId === member.id).length;
                const appCount = applications.filter((a) => a.assignedExecutiveId === member.id).length;
                return (
                  <tr key={member.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#EAF2FF] text-[#145CE5] font-bold flex items-center justify-center shrink-0">
                          <UserCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#0B2454]">{member.name}</p>
                          <p className="text-[11px] text-[#718096]">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#14213D]">{member.role}</td>
                    <td className="py-3 px-4 text-[#475569]">{member.branch}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">{leadCount}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">{appCount}</td>
                    <td className="py-3 px-4">
                      <StatusTag status={member.active ? 'Active' : 'Inactive'} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStaffActive(member.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#475569] hover:text-[#0B2454] cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{member.active ? 'Deactivate' : 'Activate'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Team Member">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">Full Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Work Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Role</label>
              <Select value={role} onChange={(e) => setRole(e.target.value as StaffMember['role'])}>
                <option value="Super Admin">Super Admin</option>
                <option value="Operations Manager">Operations Manager</option>
                <option value="Loan Executive">Loan Executive</option>
                <option value="Finance">Finance</option>
                <option value="Compliance / Audit">Compliance / Audit</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Branch</label>
              <Input value={branch} onChange={(e) => setBranch(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Member</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
