import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  FileText,
  FolderOpen,
  Headphones,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { toast } from 'sonner';

interface ProfileScreenProps {
  initialSubScreen?: 'main' | 'notifications' | 'privacy' | 'support' | 'edit';
  onOpenApplications: () => void;
  onOpenDocuments: () => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  initialSubScreen = 'main',
  onOpenApplications,
  onOpenDocuments,
  onLogout,
}) => {
  const { customerUser, setCustomerUser, notifications, markNotificationRead, markAllNotificationsRead } =
    useAarohan();
  const [subScreen, setSubScreen] = useState<'main' | 'notifications' | 'privacy' | 'support' | 'edit'>(
    initialSubScreen
  );

  const [editName, setEditName] = useState(customerUser.name);
  const [editEmail, setEditEmail] = useState(customerUser.email);
  const [editCity, setEditCity] = useState(customerUser.city);
  const [grievanceText, setGrievanceText] = useState('');

  if (subScreen === 'edit') {
    return (
      <div className="bg-[#F6F8FC] min-h-full p-4 space-y-4">
        <button
          type="button"
          onClick={() => setSubScreen('main')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2454] min-h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Profile Details</span>
        </button>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">Full Name</label>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">Email</label>
            <input
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B2454] mb-1">City</label>
            <input
              value={editCity}
              onChange={(e) => setEditCity(e.target.value)}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-xl"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setCustomerUser((prev) => ({
                ...prev,
                name: editName,
                email: editEmail,
                city: editCity,
              }));
              toast.success('Profile updated');
              setSubScreen('main');
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#145CE5] text-white text-xs font-semibold cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </div>
    );
  }

  if (subScreen === 'notifications') {
    return (
      <div className="bg-[#F6F8FC] min-h-full p-4 space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSubScreen('main')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2454] min-h-[40px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Notifications</span>
          </button>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs font-semibold text-[#145CE5] cursor-pointer"
          >
            Mark all read
          </button>
        </div>
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markNotificationRead(n.id)}
              className={`w-full text-left bg-white border rounded-2xl p-3.5 cursor-pointer ${
                n.read ? 'border-[#E2E8F0]' : 'border-[#145CE5] bg-[#EAF2FF]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-[#145CE5]">{n.type}</span>
                <span className="text-[10px] text-[#718096] tabular-nums">{n.timestamp}</span>
              </div>
              <p className="text-xs font-bold text-[#0B2454] mt-1">{n.title}</p>
              <p className="text-[11px] text-[#475569] mt-0.5 leading-relaxed">{n.message}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (subScreen === 'privacy') {
    return (
      <div className="bg-[#F6F8FC] min-h-full p-4 space-y-4">
        <button
          type="button"
          onClick={() => setSubScreen('main')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2454] min-h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Privacy & Consent</span>
        </button>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0B2454]">Lender Partner File Sharing</p>
              <p className="text-[11px] text-[#718096] mt-0.5">
                Allow Aarohan Finance to forward verified applications to matched banks/NBFCs.
              </p>
            </div>
            <input
              type="checkbox"
              checked={customerUser.consentBureau}
              onChange={(e) => {
                setCustomerUser((p) => ({ ...p, consentBureau: e.target.checked }));
                toast.success('Consent preference saved');
              }}
              className="w-4 h-4 accent-[#145CE5]"
            />
          </div>
          <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0B2454]">Application Status Alerts</p>
              <p className="text-[11px] text-[#718096] mt-0.5">
                Receive SMS, Email & in-app notifications on application milestones.
              </p>
            </div>
            <input
              type="checkbox"
              checked={customerUser.consentWhatsapp}
              onChange={(e) => {
                setCustomerUser((p) => ({ ...p, consentWhatsapp: e.target.checked }));
                toast.success('Alert preference saved');
              }}
              className="w-4 h-4 accent-[#145CE5]"
            />
          </div>
        </div>
      </div>
    );
  }

  if (subScreen === 'support') {
    return (
      <div className="bg-[#F6F8FC] min-h-full p-4 space-y-4">
        <button
          type="button"
          onClick={() => setSubScreen('main')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2454] min-h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Help & Grievance Redressal</span>
        </button>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2 text-xs">
          <p className="font-bold text-[#0B2454]">Customer Support Desk</p>
          <p className="text-[#475569]">Toll-Free Advisory: 1800-202-7480 (Mon–Sat)</p>
          <p className="text-[#475569]">Email: care@aarohanfinance.in</p>
          <p className="text-[#718096] pt-2 border-t border-[#F1F5F9]">
            Nodal Grievance Officer: Kavita Iyer · grievance@aarohanfinance.in · Trionex India
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
          <p className="text-xs font-bold text-[#0B2454]">Raise Support or Grievance Ticket</p>
          <textarea
            rows={3}
            value={grievanceText}
            onChange={(e) => setGrievanceText(e.target.value)}
            placeholder="Describe your query or feedback regarding an application..."
            className="w-full p-3 text-xs border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
          />
          <button
            type="button"
            onClick={() => {
              if (!grievanceText.trim()) return;
              toast.success('Support ticket #GRV-2026-84 logged. Expected response in 24 hrs.');
              setGrievanceText('');
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#0B2454] text-white text-xs font-semibold cursor-pointer"
          >
            Submit Support Ticket
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      label: 'Profile Details',
      sub: 'Name, email & residential city',
      icon: <User className="w-4 h-4 text-[#145CE5]" />,
      action: () => setSubScreen('edit'),
    },
    {
      label: 'My Applications',
      sub: 'Track active & past loan enquiries',
      icon: <FileText className="w-4 h-4 text-[#145CE5]" />,
      action: onOpenApplications,
    },
    {
      label: 'My Documents',
      sub: 'KYC & income verification vault',
      icon: <FolderOpen className="w-4 h-4 text-[#145CE5]" />,
      action: onOpenDocuments,
    },
    {
      label: 'Notifications',
      sub: `${notifications.filter((n) => !n.read).length} unread updates`,
      icon: <Bell className="w-4 h-4 text-[#145CE5]" />,
      action: () => setSubScreen('notifications'),
    },
    {
      label: 'Privacy & Consent',
      sub: 'Manage lender sharing & alerts',
      icon: <ShieldCheck className="w-4 h-4 text-[#145CE5]" />,
      action: () => setSubScreen('privacy'),
    },
    {
      label: 'Help & Support',
      sub: 'Advisory desk & grievance escalation',
      icon: <Headphones className="w-4 h-4 text-[#145CE5]" />,
      action: () => setSubScreen('support'),
    },
  ];

  return (
    <div className="bg-[#F6F8FC] min-h-full pb-8">
      <div className="bg-[#0B2454] text-white px-4 pt-6 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#145CE5] flex items-center justify-center text-lg font-bold shrink-0">
            {customerUser.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)}
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold truncate">{customerUser.name}</h1>
            <p className="text-xs text-blue-200 tabular-nums mt-0.5">{customerUser.phone}</p>
            <p className="text-[11px] text-blue-200/80 truncate">{customerUser.email}</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl divide-y divide-[#F1F5F9] overflow-hidden">
          {menuItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors text-left min-h-[58px] cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0B2454]">{item.label}</p>
                  <p className="text-[11px] text-[#718096] truncate">{item.sub}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[48px] bg-white border border-red-200 text-[#DC5252] hover:bg-red-50 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>

        <p className="text-center text-[10px] text-[#718096] pt-2">
          Aarohan Finance · Developed by Trionex India
        </p>
      </div>
    </div>
  );
};
