import React, { useState } from 'react';
import { Bell, Check, Lock, ShieldCheck } from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { NotificationType } from '../../../types/fintech';
import { Button, Card, Input, Select, Textarea } from '../../ui/primitives';
import { toast } from 'sonner';

// 1. Notifications Center
export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAarohan();
  const [filterType, setFilterType] = useState<'All' | NotificationType>('All');
  const [readFilter, setReadFilter] = useState<'All' | 'Unread' | 'Read'>('All');

  const types: NotificationType[] = [
    'New lead assigned',
    'Application submitted',
    'Documents pending',
    'Lender response received',
    'Follow-up reminder',
    'Application status changed',
    'Commission received',
  ];

  const filtered = notifications.filter((n) => {
    const okType = filterType === 'All' || n.type === filterType;
    const okRead =
      readFilter === 'All' || (readFilter === 'Unread' ? !n.read : n.read);
    return okType && okRead;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Notification Center</h1>
          <p className="text-xs text-[#718096]">
            Operational alerts for leads, document requests, lender responses, and commission payouts.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <Check className="w-3.5 h-3.5" />
          <span>Mark All Read</span>
        </Button>
      </div>

      <Card className="p-4 flex flex-wrap items-center gap-3">
        <Select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as 'All' | NotificationType)}
          className="w-60"
        >
          <option value="All">All Notification Types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
          {(['All', 'Unread', 'Read'] as const).map((rf) => (
            <button
              key={rf}
              type="button"
              onClick={() => setReadFilter(rf)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                readFilter === rf ? 'bg-white text-[#0B2454] shadow-xs' : 'text-[#475569]'
              }`}
            >
              {rf}
            </button>
          ))}
        </div>
      </Card>

      <div className="space-y-2.5">
        {filtered.map((n) => (
          <Card
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`p-4 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
              !n.read ? 'border-[#145CE5] bg-[#EAF2FF]/35' : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  !n.read ? 'bg-[#145CE5] text-white' : 'bg-[#F1F5F9] text-[#718096]'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-semibold text-[#145CE5]">{n.type}</span>
                  <span className="text-[#718096]">· {n.timestamp}</span>
                  {!n.read && <span className="font-bold text-[#0B2454]">· Unread</span>}
                </div>
                <p className="text-sm font-bold text-[#0B2454] mt-0.5">{n.title}</p>
                <p className="text-xs text-[#475569] mt-0.5">{n.message}</p>
              </div>
            </div>
            {n.relatedId && (
              <span className="font-mono text-[11px] font-semibold text-[#718096] tabular-nums shrink-0">
                {n.relatedId}
              </span>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

// 2. Roles & Permissions Matrix
const PERMISSION_ROWS = [
  'Platform & System Configuration',
  'Staff & Role Management',
  'View All Leads & Applications',
  'Assign Cases to Executives',
  'Forward Files to Lender Partners',
  'Update Assigned Lead / Case Status',
  'Upload & Verify Customer Documents',
  'Commission Ledger & Settlements',
  'Financial & Disbursement Reports',
  'Read-Only Audit & Consent Review',
] as const;

const ROLES = [
  'SUPER ADMIN',
  'OPERATIONS MANAGER',
  'LOAN EXECUTIVE',
  'FINANCE',
  'COMPLIANCE / AUDIT',
] as const;

export const RolesPermissionsView: React.FC = () => {
  const [matrix, setMatrix] = useState<Record<string, Record<string, boolean>>>({
    'SUPER ADMIN': Object.fromEntries(PERMISSION_ROWS.map((p) => [p, true])),
    'OPERATIONS MANAGER': {
      'Platform & System Configuration': false,
      'Staff & Role Management': true,
      'View All Leads & Applications': true,
      'Assign Cases to Executives': true,
      'Forward Files to Lender Partners': true,
      'Update Assigned Lead / Case Status': true,
      'Upload & Verify Customer Documents': true,
      'Commission Ledger & Settlements': false,
      'Financial & Disbursement Reports': true,
      'Read-Only Audit & Consent Review': true,
    },
    'LOAN EXECUTIVE': {
      'Platform & System Configuration': false,
      'Staff & Role Management': false,
      'View All Leads & Applications': false,
      'Assign Cases to Executives': false,
      'Forward Files to Lender Partners': false,
      'Update Assigned Lead / Case Status': true,
      'Upload & Verify Customer Documents': true,
      'Commission Ledger & Settlements': false,
      'Financial & Disbursement Reports': false,
      'Read-Only Audit & Consent Review': false,
    },
    FINANCE: {
      'Platform & System Configuration': false,
      'Staff & Role Management': false,
      'View All Leads & Applications': false,
      'Assign Cases to Executives': false,
      'Forward Files to Lender Partners': false,
      'Update Assigned Lead / Case Status': false,
      'Upload & Verify Customer Documents': false,
      'Commission Ledger & Settlements': true,
      'Financial & Disbursement Reports': true,
      'Read-Only Audit & Consent Review': true,
    },
    'COMPLIANCE / AUDIT': {
      'Platform & System Configuration': false,
      'Staff & Role Management': false,
      'View All Leads & Applications': true,
      'Assign Cases to Executives': false,
      'Forward Files to Lender Partners': false,
      'Update Assigned Lead / Case Status': false,
      'Upload & Verify Customer Documents': false,
      'Commission Ledger & Settlements': false,
      'Financial & Disbursement Reports': true,
      'Read-Only Audit & Consent Review': true,
    },
  });

  const togglePermission = (role: string, perm: string) => {
    setMatrix((prev) => ({
      ...prev,
      [role]: { ...prev[role], [perm]: !prev[role][perm] },
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Roles & Permissions</h1>
          <p className="text-xs text-[#718096]">
            Role-based access control matrix governing customer records, lender handoffs, finance, and audit visibility.
          </p>
        </div>
        <Button onClick={() => toast.success('Role permission matrix saved')}>
          Save Permission Matrix
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#0B2454]">
                <th className="py-3.5 px-4">Capability / Module Permission</th>
                {ROLES.map((r) => (
                  <th key={r} className="py-3.5 px-3 text-center whitespace-nowrap">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {PERMISSION_ROWS.map((perm) => (
                <tr key={perm} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 font-medium text-[#14213D]">{perm}</td>
                  {ROLES.map((role) => (
                    <td key={role} className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={!!matrix[role]?.[perm]}
                        disabled={role === 'SUPER ADMIN'}
                        onChange={() => togglePermission(role, perm)}
                        aria-label={`${role} ${perm}`}
                        className="w-4 h-4 accent-[#145CE5] cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// 3. Settings (All 12 Sections)
const SETTINGS_SECTIONS = [
  'Business Profile',
  'Company Details',
  'Loan Categories',
  'Lender Configuration',
  'User Management',
  'Roles & Permissions',
  'Notification Settings',
  'OTP Provider Configuration',
  'Email Configuration',
  'Privacy & Consent',
  'Security Settings',
  'Audit Logs',
] as const;

export const SettingsView: React.FC = () => {
  const { loanProducts, lenders, staff, auditLogs } = useAarohan();
  const [activeTab, setActiveTab] = useState<(typeof SETTINGS_SECTIONS)[number]>('Business Profile');
  const [companyName, setCompanyName] = useState('Aarohan Finance (A Product by Trionex India)');
  const [cinNumber, setCinNumber] = useState('U67190MH2024PTC412980');
  const [otpProvider, setOtpProvider] = useState('MSG91 Enterprise DLT (Configured in Demo Mode)');
  const [smtpHost, setSmtpHost] = useState('smtp.aarohanfinance.in');
  const [consentText, setConsentText] = useState(
    'I authorize Aarohan Finance to assist with loan consultancy and forward my verified file to selected RBI-regulated lender partners.'
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2454]">Platform Settings</h1>
        <p className="text-xs text-[#718096]">
          Configure business identity, consultancy disclosures, integrations, and security policies.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-3 p-2 space-y-1">
          {SETTINGS_SECTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setActiveTab(sec)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === sec
                  ? 'bg-[#0B2454] text-white'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0B2454]'
              }`}
            >
              {sec}
            </button>
          ))}
        </Card>

        <Card className="lg:col-span-9 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <h2 className="text-base font-bold text-[#0B2454]">{activeTab}</h2>
            <span className="text-[11px] text-[#718096]">Local Configuration Mode</span>
          </div>

          {(activeTab === 'Business Profile' || activeTab === 'Company Details') && (
            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                  Brand & Legal Entity
                </label>
                <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                    Corporate CIN
                  </label>
                  <Input value={cinNumber} onChange={(e) => setCinNumber(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                    Technology Partner
                  </label>
                  <Input value="Trionex India (Software · Cloud · Product)" readOnly />
                </div>
              </div>
              <Button onClick={() => toast.success(`${activeTab} updated`)}>Save Changes</Button>
            </div>
          )}

          {activeTab === 'Loan Categories' && (
            <div className="space-y-2.5">
              {loanProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B2454]">{p.title}</p>
                    <p className="text-[#718096]">{p.indicativeRateRange}</p>
                  </div>
                  <span className="text-[#16A36A] font-semibold">Enabled</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Lender Configuration' && (
            <div className="space-y-2.5">
              {lenders.map((l) => (
                <div
                  key={l.id}
                  className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B2454]">{l.name}</p>
                    <p className="text-[#718096] tabular-nums">
                      {l.partnerCode} · Payout {l.commissionRatePct}%
                    </p>
                  </div>
                  <span className={l.active ? 'text-[#16A36A] font-semibold' : 'text-[#DC5252] font-semibold'}>
                    {l.active ? 'Active' : 'Paused'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'User Management' && (
            <div className="space-y-2.5">
              {staff.map((s) => (
                <div
                  key={s.id}
                  className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B2454]">{s.name}</p>
                    <p className="text-[#718096]">{s.email}</p>
                  </div>
                  <span className="font-semibold text-[#145CE5]">{s.role}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Roles & Permissions' && (
            <div className="text-xs text-[#475569] space-y-2">
              <p>Five enterprise roles configured: Super Admin, Operations Manager, Loan Executive, Finance, and Compliance / Audit.</p>
              <p className="text-[#718096]">Use the dedicated Roles & Permissions tab in the sidebar to edit capability toggles.</p>
            </div>
          )}

          {(activeTab === 'Notification Settings' ||
            activeTab === 'OTP Provider Configuration' ||
            activeTab === 'Email Configuration') && (
            <div className="space-y-4 max-w-xl text-xs">
              <div>
                <label className="block font-semibold text-[#0B2454] mb-1">
                  {activeTab === 'OTP Provider Configuration'
                    ? 'SMS / OTP Gateway Profile'
                    : activeTab === 'Email Configuration'
                    ? 'SMTP Relay Host'
                    : 'Default Alert Channels'}
                </label>
                <Input
                  value={activeTab === 'Email Configuration' ? smtpHost : otpProvider}
                  onChange={(e) =>
                    activeTab === 'Email Configuration'
                      ? setSmtpHost(e.target.value)
                      : setOtpProvider(e.target.value)
                  }
                />
              </div>
              <p className="text-[#718096]">
                Note: External SMS, Email, and Lender API webhooks are mocked in this frontend demonstration.
              </p>
              <Button onClick={() => toast.success(`${activeTab} saved`)}>Save Configuration</Button>
            </div>
          )}

          {(activeTab === 'Privacy & Consent' || activeTab === 'Security Settings') && (
            <div className="space-y-4 max-w-xl text-xs">
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EAF2FF] border border-[#C5DAFF] text-[#0B2454]">
                <Lock className="w-4 h-4 text-[#145CE5] shrink-0 mt-0.5" />
                <span>
                  LSP Compliance Standard: Customer consent timestamps are logged before any file can be forwarded to a lender partner.
                </span>
              </div>
              <div>
                <label className="block font-semibold text-[#0B2454] mb-1">
                  Mandatory Customer Consent Declaration
                </label>
                <Textarea
                  rows={3}
                  value={consentText}
                  onChange={(e) => setConsentText(e.target.value)}
                />
              </div>
              <Button onClick={() => toast.success('Compliance settings updated')}>
                Update Policy
              </Button>
            </div>
          )}

          {activeTab === 'Audit Logs' && (
            <div className="space-y-2">
              {auditLogs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#0B2454]">
                      {log.action} · {log.targetId}
                    </p>
                    <p className="text-[#475569]">{log.details}</p>
                  </div>
                  <span className="text-[11px] text-[#718096] tabular-nums shrink-0">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

// 4. Activity Logs View
export const ActivityLogsView: React.FC = () => {
  const { auditLogs } = useAarohan();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Compliance & Activity Logs</h1>
          <p className="text-xs text-[#718096]">
            Immutable operational ledger recording consent capture, status changes, and lender handoffs.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A36A]">
          <ShieldCheck className="w-4 h-4" />
          <span>Audit Ready</span>
        </span>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Reference ID</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {auditLogs.map((l) => (
                <tr key={l.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 tabular-nums text-[#718096] whitespace-nowrap">
                    {l.timestamp}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0B2454] whitespace-nowrap">
                    {l.actor}
                  </td>
                  <td className="py-3 px-4 text-[#475569] whitespace-nowrap">{l.role}</td>
                  <td className="py-3 px-4 font-medium text-[#145CE5] whitespace-nowrap">
                    {l.action}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#0B2454]">{l.targetId}</td>
                  <td className="py-3 px-4 text-[#475569]">{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
