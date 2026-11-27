import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAarohan } from '../../../context/AarohanContext';
import {
  CATEGORY_DISTRIBUTION_DATA,
  CONVERSION_FUNNEL_DATA,
  LENDER_PERFORMANCE_DATA,
  MONTHLY_DISBURSEMENT_TRENDS,
  MONTHLY_LEAD_ACQUISITION,
} from '../../../data/mockData';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { StatusTag } from '../../ui/StatusTag';
import { Card, Input, Select } from '../../ui/primitives';

interface OperationsDashboardProps {
  onOpenApplication: (appId: string) => void;
  onNavigateView: (viewId: string) => void;
}

const PIE_COLORS = ['#0B2454', '#145CE5', '#3278F6', '#60A5FA', '#93C5FD', '#CBD5E1'];

export const OperationsDashboard: React.FC<OperationsDashboardProps> = ({
  onOpenApplication,
  onNavigateView,
}) => {
  const { applications, staff, lenders, auditLogs, leads } = useAarohan();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // Base KPI counts reflect illustrative platform baseline + live additions
  const totalLeadsDisplay = 1284 + Math.max(0, leads.length - 8);
  const activeCasesDisplay = 436 + Math.max(0, applications.length - 6);
  const approvedCount = 187 + applications.filter((a) => a.status === 'Approved').length - 1;
  const disbursedCount = 121 + applications.filter((a) => a.status === 'Disbursed').length - 1;

  const kpis = [
    { label: 'Total Leads', value: totalLeadsDisplay.toLocaleString('en-IN'), delta: '+14.2% MoM', onClick: () => onNavigateView('lead-management') },
    { label: 'Active Cases', value: activeCasesDisplay.toLocaleString('en-IN'), delta: '+8.6% MoM', onClick: () => onNavigateView('loan-applications') },
    { label: 'Lender Approved', value: approvedCount.toLocaleString('en-IN'), delta: '+11.4% MoM', onClick: () => onNavigateView('loan-applications') },
    { label: 'Disbursed', value: disbursedCount.toLocaleString('en-IN'), delta: '+9.8% MoM', onClick: () => onNavigateView('disbursements') },
  ];

  const filteredQueue = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications
      .filter((app) => {
        const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
        const matchesSearch =
          !q ||
          app.id.toLowerCase().includes(q) ||
          app.customerName.toLowerCase().includes(q) ||
          LOAN_CATEGORY_LABELS[app.loanCategory].toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) =>
        sortAsc
          ? a.requestedAmount - b.requestedAmount
          : b.requestedAmount - a.requestedAmount
      );
  }, [applications, search, statusFilter, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredQueue.length / pageSize));
  const paginatedQueue = filteredQueue.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card
            key={kpi.label}
            onClick={kpi.onClick}
            className="p-5 hover:border-[#145CE5] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#718096]">{kpi.label}</span>
              <ArrowUpRight className="w-4 h-4 text-[#145CE5]" />
            </div>
            <p className="text-3xl font-bold text-[#0B2454] tabular-nums mt-2">
              {kpi.value}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#16A36A]">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{kpi.delta}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Row 1: Monthly Lead Acquisition + Application Conversion Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#0B2454]">Monthly Lead Acquisition</h2>
              <p className="text-xs text-[#718096]">Total inbound enquiries vs qualified pipeline</p>
            </div>
            <span className="text-xs font-medium text-[#718096]">Jun – Nov 2026</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_LEAD_ACQUISITION}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="leads"
                  name="Total Leads"
                  stroke="#0B2454"
                  fill="#EAF2FF"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="qualified"
                  name="Qualified"
                  stroke="#145CE5"
                  fill="#3278F6"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-[#0B2454]">Application Conversion Funnel</h2>
            <p className="text-xs text-[#718096]">Consultancy verification to lender disbursement</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CONVERSION_FUNNEL_DATA} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#718096' }} />
                <YAxis dataKey="stage" type="category" width={92} tick={{ fontSize: 11, fill: '#14213D' }} />
                <Tooltip />
                <Bar dataKey="count" name="Cases" fill="#145CE5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2: Loan Category Distribution + Monthly Disbursement Trends + Lender-wise Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 p-5">
          <h2 className="text-sm font-bold text-[#0B2454]">Loan Category Distribution</h2>
          <p className="text-xs text-[#718096] mb-2">Share by application volume (%)</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_DISTRIBUTION_DATA}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={74}
                  paddingAngle={2}
                >
                  {CATEGORY_DISTRIBUTION_DATA.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${Number(v ?? 0)}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
            {CATEGORY_DISTRIBUTION_DATA.map((c, idx) => (
              <div key={c.name} className="flex items-center justify-between gap-1">
                <span className="flex items-center gap-1.5 text-[#475569] truncate">
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="truncate">{c.name}</span>
                </span>
                <span className="font-semibold text-[#0B2454] tabular-nums">{c.value}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5">
          <h2 className="text-sm font-bold text-[#0B2454]">Monthly Disbursement Trends</h2>
          <p className="text-xs text-[#718096] mb-3">Partner-disbursed volume (₹ Lakhs)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_DISBURSEMENT_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} />
                <Tooltip formatter={(val) => `₹${Number(val ?? 0)} Lakhs`} />
                <Line
                  type="monotone"
                  dataKey="amountLakhs"
                  name="Disbursed (₹ L)"
                  stroke="#16A36A"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5">
          <h2 className="text-sm font-bold text-[#0B2454]">Lender-wise Performance</h2>
          <p className="text-xs text-[#718096] mb-3">Forwarded vs Approved vs Disbursed</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={LENDER_PERFORMANCE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="lender" tick={{ fontSize: 10, fill: '#718096' }} />
                <YAxis tick={{ fontSize: 11, fill: '#718096' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="forwarded" name="Forwarded" fill="#93C5FD" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#145CE5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="disbursed" name="Disbursed" fill="#0B2454" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Application Queue + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-8 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0B2454]">Recent Application Queue</h2>
              <p className="text-xs text-[#718096]">
                Click any application to inspect verification, documents, or lender handoff
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-48">
                <Search className="w-3.5 h-3.5 text-[#718096] absolute left-3 top-3" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search ID or customer"
                  className="pl-8 h-9 text-xs"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-40 h-9 text-xs"
              >
                <option value="All">All Statuses</option>
                <option value="Application Submitted">Submitted</option>
                <option value="Initial Verification">Initial Verification</option>
                <option value="Partner Received">Partner Received</option>
                <option value="Lender Review">Lender Review</option>
                <option value="Approved">Approved</option>
                <option value="Disbursed">Disbursed</option>
                <option value="Rejected">Rejected</option>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                  <th className="py-2.5 pr-3">Application ID</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Loan Type</th>
                  <th className="py-2.5 pr-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSortAsc((v) => !v)}
                      className="inline-flex items-center gap-1 hover:text-[#0B2454] cursor-pointer"
                    >
                      <span>Amount</span>
                      <ArrowDownUp className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 pr-3">Executive</th>
                  <th className="py-2.5 pr-3">Lender Partner</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {paginatedQueue.map((app) => {
                  const exec = staff.find((s) => s.id === app.assignedExecutiveId);
                  const lender = lenders.find((l) => l.id === app.lenderPartnerId);
                  return (
                    <tr key={app.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 pr-3 font-mono font-semibold text-[#0B2454] tabular-nums whitespace-nowrap">
                        {app.id}
                      </td>
                      <td className="py-3 pr-3 font-medium text-[#14213D] whitespace-nowrap">
                        {app.customerName}
                      </td>
                      <td className="py-3 pr-3 text-[#475569] whitespace-nowrap">
                        {LOAN_CATEGORY_LABELS[app.loanCategory]}
                      </td>
                      <td className="py-3 pr-3 text-right font-semibold text-[#0B2454] tabular-nums whitespace-nowrap">
                        {formatINR(app.requestedAmount)}
                      </td>
                      <td className="py-3 pr-3 text-[#475569] whitespace-nowrap">
                        {exec?.name ?? 'Unassigned'}
                      </td>
                      <td className="py-3 pr-3 text-[#475569] whitespace-nowrap">
                        {lender?.name ?? 'Pending Selection'}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusTag status={app.status} />
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenApplication(app.id)}
                          className="text-xs font-semibold text-[#145CE5] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {paginatedQueue.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-xs text-[#718096]">
                      No applications match the active filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#718096]">
            <span className="tabular-nums">
              Showing {paginatedQueue.length} of {filteredQueue.length} applications
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 tabular-nums font-medium text-[#0B2454]">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-4 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0B2454]">Recent Activity</h2>
            <button
              type="button"
              onClick={() => onNavigateView('activity-logs')}
              className="text-xs font-semibold text-[#145CE5] hover:underline cursor-pointer"
            >
              Audit Trail
            </button>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#718096]">
                  <span className="font-semibold text-[#145CE5]">{log.action}</span>
                  <span className="tabular-nums">{log.timestamp}</span>
                </div>
                <p className="text-xs text-[#14213D] mt-1 leading-relaxed">{log.details}</p>
                <p className="text-[11px] text-[#718096] mt-0.5 tabular-nums">
                  {log.actor} · Ref {log.targetId}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
