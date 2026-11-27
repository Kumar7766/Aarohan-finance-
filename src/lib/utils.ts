import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LoanCategoryId } from '../types/fintech';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatCompactINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return formatINR(amount);
}

export function calculateEMI(
  principal: number,
  annualRatePercent: number,
  tenureYears: number
) {
  const months = Math.max(1, Math.round(tenureYears * 12));
  const monthlyRate = annualRatePercent / 12 / 100;

  if (monthlyRate <= 0) {
    const emi = principal / months;
    return {
      monthlyEmi: emi,
      totalRepayment: principal,
      totalInterest: 0,
      principal,
    };
  }

  const factor = Math.pow(1 + monthlyRate, months);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  const totalRepayment = emi * months;
  const totalInterest = totalRepayment - principal;

  return {
    monthlyEmi: Math.round(emi),
    totalRepayment: Math.round(totalRepayment),
    totalInterest: Math.round(totalInterest),
    principal: Math.round(principal),
  };
}

export const LOAN_CATEGORY_LABELS: Record<LoanCategoryId, string> = {
  personal: 'Personal Loan',
  home: 'Home Loan',
  business: 'Business Loan',
  vehicle: 'Vehicle Loan',
  education: 'Education Loan',
  lap: 'Loan Against Property',
};

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
