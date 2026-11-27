import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileSearch,
  Send,
  XCircle,
} from 'lucide-react';
import { cn } from '../../lib/utils';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function getStatusTone(status: string): Tone {
  const s = status.toLowerCase();
  if (
    s.includes('approved') ||
    s.includes('disbursed') ||
    s.includes('settled') ||
    s.includes('verified') ||
    s.includes('converted') ||
    s === 'active'
  ) {
    return 'success';
  }
  if (
    s.includes('pending') ||
    s.includes('review') ||
    s.includes('processing') ||
    s.includes('today') ||
    s.includes('verification') ||
    s.includes('interested')
  ) {
    return 'warning';
  }
  if (
    s.includes('rejected') ||
    s.includes('overdue') ||
    s.includes('re-upload') ||
    s.includes('inactive') ||
    s.includes('closed')
  ) {
    return 'danger';
  }
  if (
    s.includes('submitted') ||
    s.includes('partner') ||
    s.includes('uploaded') ||
    s.includes('new') ||
    s.includes('contacted')
  ) {
    return 'info';
  }
  return 'neutral';
}

const toneClasses: Record<Tone, string> = {
  success: 'bg-emerald-50 text-[#16A36A] border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-[#DC5252] border-red-200',
  info: 'bg-[#EAF2FF] text-[#145CE5] border-[#C5DAFF]',
  neutral: 'bg-slate-100 text-[#475569] border-slate-200',
};

const toneIcon: Record<Tone, React.ReactNode> = {
  success: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
  warning: <Clock className="w-3.5 h-3.5 shrink-0" />,
  danger: <XCircle className="w-3.5 h-3.5 shrink-0" />,
  info: <Send className="w-3.5 h-3.5 shrink-0" />,
  neutral: <FileSearch className="w-3.5 h-3.5 shrink-0" />,
};

interface StatusTagProps {
  status: string;
  tone?: Tone;
  showIcon?: boolean;
  className?: string;
}

export const StatusTag: React.FC<StatusTagProps> = ({
  status,
  tone,
  showIcon = true,
  className,
}) => {
  const resolvedTone = tone ?? getStatusTone(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0',
        toneClasses[resolvedTone],
        className
      )}
    >
      {showIcon && (resolvedTone === 'danger' && status.toLowerCase().includes('overdue') ? <AlertCircle className="w-3.5 h-3.5 shrink-0" /> : toneIcon[resolvedTone])}
      <span>{status}</span>
    </span>
  );
};
