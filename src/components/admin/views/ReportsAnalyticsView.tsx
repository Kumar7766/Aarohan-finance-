import React, { useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAarohan } from '../../../context/AarohanContext';
import {
  CATEGORY_DISTRIBUTION_DATA,
  LENDER_PERFORMANCE_DATA,
  MONTHLY_DISBURSEMENT_TRENDS,
  MONTHLY_LEAD_ACQUISITION,
} from '../../../data/mockData';
import { exportToCSV, formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { Button, Card, Input, Select } from '../../ui/primitives';
import { toast } from 'sonner';

const REPORT_TYPES = [
  'Lead acquisition',
  'Lead conversion',
  'Loan applications',
  'Loan category performance',
  'Lender-wise applications',
  'Approval and rejection statistics',
  'Disbursement reports',
  'Employee performance',
  'Commission reports',
  'Follow-up reports',
] as const;

type ReportType = (typeof REPORT_TYPES)[number];

export const ReportsAnalyticsView: React.FC = () => {
  const { applications, leads, staff, commissions, followUps } = useAarohan();
  const [selectedReport, setSelectedReport] = useState<ReportType>('Lead acquisition');
  const [dateFrom, setDateFrom] = useState('2026-06-01');
  const [dateTo, setDateTo] = useState('2026-11-26');

  const handleExportExcel = () => {
    exportToCSV(
      `aarohan_${selectedReport.toLowerCase().replace(/\s+/g, '_')}.csv`,
      ['Report Type', 'Metric / Label', 'Count / Volume', 'Period'],
      [
        [selectedReport, 'Total Leads', leads.length, `${dateFrom} to ${dateTo}`],
        [selectedReport, 'Total Applications', applications.length, `${dateFrom} to ${dateTo}`],
        [selectedReport, 'Commission Records', commissions.length, `${dateFrom} to ${dateTo}`],
        [selectedReport, 'Follow-ups Logged', followUps.length, `${dateFrom} to ${dateTo}`],
      ]
    );
    toast.success(`Exported ${selectedReport} Excel/CSV`);
  };

  const handleDownloadPdf = () => {
    toast.success(`Prepared ${selectedReport} print-ready PDF`);
    window.print();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">Reports & Analytics</h1>
          <p className="text-xs text-[#718096]">
            Generate operational, lender, executive, and commission reports with export controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadPdf}>
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportExcel}>
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </Button>
        </div>
      </div>

      {/* Report Selector & Date Filters */}
      <Card className="p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[240px]">
          <label className="block text-[11px] font-semibold text-[#718096] mb-1">
            Report Category
          </label>
          <Select
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value as ReportType)}
          >
            {REPORT_TYPES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#718096] mb-1">From Date</label>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-40"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#718096] mb-1">To Date</label>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-40"
          />
        </div>
      </Card>

      {/* Report Chart */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#0B2454]">{selectedReport}</h2>
            <p className="text-xs text-[#718096] tabular-nums">
              Reporting Window: {dateFrom} to {dateTo} (Illustrative Data)
            </p>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            {selectedReport.includes('Lender') || selectedReport.includes('Approval') ? (
              <BarChart data={LENDER_PERFORMANCE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="lender" tick={{ fontSize: 12, fill: '#718096' }} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} />
                <Tooltip />
                <Bar dataKey="forwarded" name="Forwarded" fill="#93C5FD" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#145CE5" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : selectedReport.includes('Disbursement') || selectedReport.includes('Commission') ? (
              <BarChart data={MONTHLY_DISBURSEMENT_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} />
                <Tooltip formatter={(val) => `₹${Number(val ?? 0)} Lakhs`} />
                <Bar dataKey="amountLakhs" name="Disbursed (₹ L)" fill="#0B2454" radius={[6, 6, 0, 0]} />
              </BarChart>
            ) : selectedReport.includes('category') ? (
              <BarChart data={CATEGORY_DISTRIBUTION_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#718096' }} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} />
                <Tooltip />
                <Bar dataKey="amountCr" name="Pipeline (₹ Cr)" fill="#145CE5" radius={[6, 6, 0, 0]} />
              </BarChart>
            ) : (
              <BarChart data={MONTHLY_LEAD_ACQUISITION}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#718096' }} />
                <YAxis tick={{ fontSize: 12, fill: '#718096' }} />
                <Tooltip />
                <Bar dataKey="leads" name="Total Leads" fill="#0B2454" radius={[4, 4, 0, 0]} />
                <Bar dataKey="qualified" name="Qualified" fill="#145CE5" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Report Data Breakdown Table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0B2454]">Tabular Summary — {selectedReport}</h3>
          <span className="text-xs text-[#718096] tabular-nums">{applications.length} live case records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                <th className="py-3 px-4">Reference / Executive</th>
                <th className="py-3 px-4">Category / Branch</th>
                <th className="py-3 px-4 text-right">Volume / Count</th>
                <th className="py-3 px-4">Stage / Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {selectedReport === 'Employee performance'
                ? staff.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-semibold text-[#0B2454]">{s.name}</td>
                      <td className="py-3 px-4 text-[#475569]">
                        {s.role} · {s.branch}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">
                        {applications.filter((a) => a.assignedExecutiveId === s.id).length} files
                      </td>
                      <td className="py-3 px-4 text-[#16A36A] font-medium">Active</td>
                    </tr>
                  ))
                : applications.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 px-4 font-mono font-semibold text-[#0B2454] tabular-nums">
                        {a.id} · {a.customerName}
                      </td>
                      <td className="py-3 px-4 text-[#475569]">
                        {LOAN_CATEGORY_LABELS[a.loanCategory]}
                      </td>
                      <td className="py-3 px-4 text-right font-bold tabular-nums">
                        {formatINR(a.requestedAmount)}
                      </td>
                      <td className="py-3 px-4 text-[#14213D]">{a.status}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
