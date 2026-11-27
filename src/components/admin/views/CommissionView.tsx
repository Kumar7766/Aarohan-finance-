import React, { useState } from 'react';
import { CheckCircle2, Download, IndianRupee, Printer } from 'lucide-react';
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
import { exportToCSV, formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';
import { StatusTag } from '../../ui/StatusTag';
import { Button, Card, Input, Modal } from '../../ui/primitives';

interface CommissionViewProps {
  mode?: 'commissions' | 'disbursements';
}

export const CommissionView: React.FC<CommissionViewProps> = ({ mode = 'commissions' }) => {
  const { commissions, lenders, settleCommission } = useAarohan();
  const [settleId, setSettleId] = useState<string | null>(null);
  const [utrInput, setUtrInput] = useState('HDFCN261190448');

  const totalCommission = commissions.reduce((sum, c) => sum + c.commissionAmount, 0);
  const receivedCommission = commissions
    .filter((c) => c.status === 'Settled')
    .reduce((sum, c) => sum + c.commissionAmount, 0);
  const pendingCommission = totalCommission - receivedCommission;
  const totalDisbursed = commissions.reduce((sum, c) => sum + c.disbursementAmount, 0);

  const chartData = lenders
    .map((l) => ({
      lender: l.name.replace(' Ltd.', '').replace(' Bank', ''),
      commission: commissions
        .filter((c) => c.lenderPartnerId === l.id)
        .reduce((s, c) => s + c.commissionAmount, 0),
    }))
    .filter((d) => d.commission > 0);

  const handleExport = () => {
    exportToCSV(
      `aarohan_${mode}_2026.csv`,
      [
        'Record ID',
        'Application Ref',
        'Customer',
        'Lender Partner',
        'Category',
        'Disbursement (INR)',
        'Commission %',
        'Commission Amount (INR)',
        'Status',
        'Expected Settlement',
      ],
      commissions.map((c) => [
        c.id,
        c.applicationId,
        c.customerName,
        lenders.find((l) => l.id === c.lenderPartnerId)?.name ?? '',
        LOAN_CATEGORY_LABELS[c.loanCategory],
        c.disbursementAmount,
        c.commissionPct,
        c.commissionAmount,
        c.status,
        c.expectedSettlementDate,
      ])
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2454]">
            {mode === 'commissions' ? 'Commission Management' : 'Disbursement Tracking'}
          </h1>
          <p className="text-xs text-[#718096]">
            Illustrative financial ledger tracking lender-disbursed cases and consultancy payout settlements.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </Button>
          <Button size="sm" onClick={handleExport}>
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-xs font-medium text-[#718096]">
            {mode === 'commissions' ? 'Total Commission (Illustrative)' : 'Total Disbursed Volume'}
          </p>
          <p className="text-2xl font-bold text-[#0B2454] tabular-nums mt-2">
            {formatINR(mode === 'commissions' ? totalCommission : totalDisbursed)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-[#718096]">Pending Commission</p>
          <p className="text-2xl font-bold text-[#E9A23B] tabular-nums mt-2">
            {formatINR(pendingCommission)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-[#718096]">Received Commission</p>
          <p className="text-2xl font-bold text-[#16A36A] tabular-nums mt-2">
            {formatINR(receivedCommission)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-[#718096]">Monthly Earnings (Nov)</p>
          <p className="text-2xl font-bold text-[#145CE5] tabular-nums mt-2">
            {formatINR(receivedCommission)}
          </p>
        </Card>
      </div>

      {/* Chart */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold text-[#0B2454]">Lender-wise Commission Breakdown</h2>
            <p className="text-xs text-[#718096]">Illustrative consultancy payout by lending institution</p>
          </div>
          <IndianRupee className="w-4 h-4 text-[#145CE5]" />
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="lender" tick={{ fontSize: 12, fill: '#718096' }} />
              <YAxis tick={{ fontSize: 12, fill: '#718096' }} />
              <Tooltip formatter={(val) => formatINR(Number(val ?? 0))} />
              <Bar dataKey="commission" name="Commission (₹)" fill="#145CE5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Ledger Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#718096]">
                <th className="py-3 px-4">Application Ref</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Lender Partner</th>
                <th className="py-3 px-4">Loan Category</th>
                <th className="py-3 px-4 text-right">Disbursed Amount</th>
                <th className="py-3 px-4 text-right">Comm %</th>
                <th className="py-3 px-4 text-right">Commission</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Expected / UTR</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {commissions.map((rec) => {
                const lender = lenders.find((l) => l.id === rec.lenderPartnerId);
                return (
                  <tr key={rec.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#0B2454] tabular-nums">
                      {rec.applicationId}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#14213D]">{rec.customerName}</td>
                    <td className="py-3 px-4 text-[#475569]">{lender?.name}</td>
                    <td className="py-3 px-4 text-[#475569]">
                      {LOAN_CATEGORY_LABELS[rec.loanCategory]}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      {formatINR(rec.disbursementAmount)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#475569]">
                      {rec.commissionPct.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#0B2454] tabular-nums">
                      {formatINR(rec.commissionAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusTag status={rec.status} />
                    </td>
                    <td className="py-3 px-4 text-[11px] text-[#718096] tabular-nums">
                      {rec.utrNumber ? `UTR: ${rec.utrNumber}` : rec.expectedSettlementDate}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {rec.status !== 'Settled' ? (
                        <button
                          type="button"
                          onClick={() => setSettleId(rec.id)}
                          className="text-xs font-semibold text-[#145CE5] hover:underline cursor-pointer"
                        >
                          Record Payout
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#16A36A] text-[11px] font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Reconciled</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={!!settleId}
        onClose={() => setSettleId(null)}
        title="Record Commission Settlement"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">
              Bank UTR / Reference Number
            </label>
            <Input value={utrInput} onChange={(e) => setUtrInput(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSettleId(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (settleId) settleCommission(settleId, utrInput);
                setSettleId(null);
              }}
            >
              Confirm Settlement
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
