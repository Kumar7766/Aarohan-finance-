import React, { useMemo, useState } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { calculateEMI, formatINR } from '../../../lib/utils';

interface EmiCalculatorScreenProps {
  onBack: () => void;
  onProceedToApply: () => void;
}

export const EmiCalculatorScreen: React.FC<EmiCalculatorScreenProps> = ({
  onBack,
  onProceedToApply,
}) => {
  const [amount, setAmount] = useState(1500000);
  const [rate, setRate] = useState(10.5);
  const [tenureYears, setTenureYears] = useState(5);

  const emiData = useMemo(
    () => calculateEMI(amount, rate, tenureYears),
    [amount, rate, tenureYears]
  );

  const chartData = [
    { name: 'Principal', value: emiData.principal, color: '#0B2454' },
    { name: 'Total Interest', value: emiData.totalInterest, color: '#145CE5' },
  ];

  return (
    <div className="bg-[#F6F8FC] min-h-full pb-8">
      <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-4 h-[52px] flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2454] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="text-sm font-bold text-[#0B2454]">EMI Calculator</h1>
        <span className="w-10" />
      </div>

      <div className="p-4 space-y-4">
        {/* Output Summary Card */}
        <div className="bg-[#0B2454] text-white rounded-2xl p-4">
          <p className="text-[11px] text-blue-200">Estimated Monthly EMI (Indicative)</p>
          <p className="text-3xl font-bold tabular-nums mt-1">
            {formatINR(emiData.monthlyEmi)}
            <span className="text-xs font-normal text-blue-200"> / month</span>
          </p>

          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/15">
            <div>
              <p className="text-[10px] text-blue-200">Principal</p>
              <p className="text-xs font-bold tabular-nums mt-0.5">{formatINR(emiData.principal)}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200">Total Interest</p>
              <p className="text-xs font-bold tabular-nums mt-0.5">{formatINR(emiData.totalInterest)}</p>
            </div>
            <div>
              <p className="text-[10px] text-blue-200">Total Repayment</p>
              <p className="text-xs font-bold tabular-nums mt-0.5">{formatINR(emiData.totalRepayment)}</p>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#0B2454]">Loan Amount</label>
              <span className="text-xs font-bold text-[#145CE5] tabular-nums">
                {formatINR(amount)}
              </span>
            </div>
            <input
              type="range"
              min={100000}
              max={10000000}
              step={50000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full accent-[#145CE5] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#718096] tabular-nums mt-1">
              <span>₹1 Lakh</span>
              <span>₹1 Crore</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#0B2454]">Annual Interest Rate</label>
              <span className="text-xs font-bold text-[#145CE5] tabular-nums">{rate.toFixed(2)}% p.a.</span>
            </div>
            <input
              type="range"
              min={7.5}
              max={22}
              step={0.25}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full accent-[#145CE5] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#718096] tabular-nums mt-1">
              <span>7.5%</span>
              <span>22.0%</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#0B2454]">Loan Tenure</label>
              <span className="text-xs font-bold text-[#145CE5] tabular-nums">
                {tenureYears} {tenureYears === 1 ? 'Year' : 'Years'} ({tenureYears * 12} mo)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full accent-[#145CE5] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#718096] tabular-nums mt-1">
              <span>1 Yr</span>
              <span>30 Yrs</span>
            </div>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
          <h2 className="text-sm font-bold text-[#0B2454] mb-1">Principal vs Interest Breakdown</h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatINR(Number(val ?? 0))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0B2454]" />
              <span className="text-[#475569]">
                Principal ({Math.round((emiData.principal / emiData.totalRepayment) * 100)}%)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#145CE5]" />
              <span className="text-[#475569]">
                Interest ({Math.round((emiData.totalInterest / emiData.totalRepayment) * 100)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Compliance Note */}
        <div className="bg-[#EAF2FF] border border-[#C5DAFF] rounded-2xl p-3.5 flex items-start gap-2.5 text-[11px] text-[#0B2454]">
          <Info className="w-4 h-4 text-[#145CE5] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            This EMI calculation is an indicative estimate for planning purposes only and does not constitute a formal lender offer or sanction.
          </p>
        </div>

        <button
          type="button"
          onClick={onProceedToApply}
          className="w-full min-h-[48px] bg-[#145CE5] hover:bg-[#0F49B8] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
        >
          Apply for Loan Assistance
        </button>
      </div>
    </div>
  );
};
