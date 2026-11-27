import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { AarohanLogo } from '../brand/AarohanLogo';
import { useAarohan } from '../../context/AarohanContext';
import { EXECUTIVE_AVATAR } from '../../data/mockData';
import { OperationsDashboard } from './views/OperationsDashboard';
import { LeadManagementView } from './views/LeadManagementView';
import { ApplicationManagementView } from './views/ApplicationManagementView';
import { LenderPartnersView } from './views/LenderPartnersView';
import { FollowUpsView } from './views/FollowUpsView';
import { StaffManagementView } from './views/StaffManagementView';
import { CommissionView } from './views/CommissionView';
import { ReportsAnalyticsView } from './views/ReportsAnalyticsView';
import {
  ActivityLogsView,
  NotificationsView,
  RolesPermissionsView,
  SettingsView,
} from './views/SystemModulesView';

type AdminRoute =
  | 'dashboard'
  | 'all-leads'
  | 'applications'
  | 'lead-management'
  | 'loan-applications'
  | 'lender-partners'
  | 'follow-ups'
  | 'staff-management'
  | 'commissions'
  | 'disbursements'
  | 'reports'
  | 'notifications'
  | 'roles-permissions'
  | 'settings'
  | 'activity-logs';

interface NavGroup {
  title: string;
  items: { id: AdminRoute; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
      { id: 'all-leads', label: 'All Leads', icon: Users },
      { id: 'applications', label: 'Applications', icon: FileText },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { id: 'lead-management', label: 'Lead Management', icon: UserCheck },
      { id: 'loan-applications', label: 'Loan Applications', icon: FileSpreadsheet },
      { id: 'lender-partners', label: 'Lender Partners', icon: Building2 },
      { id: 'follow-ups', label: 'Follow-ups', icon: CalendarClock },
      { id: 'staff-management', label: 'Staff Management', icon: Users },
    ],
  },
  {
    title: 'FINANCE',
    items: [
      { id: 'commissions', label: 'Commission Management', icon: IndianRupee },
      { id: 'disbursements', label: 'Disbursement Tracking', icon: Wallet },
      { id: 'reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'roles-permissions', label: 'Roles & Permissions', icon: Shield },
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'activity-logs', label: 'Activity Logs', icon: Activity },
    ],
  },
];

export const AdminWorkspace: React.FC = () => {
  const { notifications, applications, leads, setPortalMode, markNotificationRead } = useAarohan();
  const [route, setRoute] = useState<AdminRoute>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [focusedAppId, setFocusedAppId] = useState<string | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const activeMeta = useMemo(() => {
    for (const g of NAV_GROUPS) {
      const found = g.items.find((i) => i.id === route);
      if (found) return { group: g.title, label: found.label };
    }
    return { group: 'OVERVIEW', label: 'Operations Dashboard' };
  }, [route]);

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const matchedApps = applications
      .filter((a) => a.id.toLowerCase().includes(q) || a.customerName.toLowerCase().includes(q))
      .slice(0, 3)
      .map((a) => ({
        id: a.id,
        title: `${a.id} · ${a.customerName}`,
        kind: 'Application',
        onSelect: () => {
          setFocusedAppId(a.id);
          setRoute('loan-applications');
          setGlobalSearch('');
        },
      }));
    const matchedLeads = leads
      .filter((l) => l.id.toLowerCase().includes(q) || l.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((l) => ({
        id: l.id,
        title: `${l.id} · ${l.name}`,
        kind: 'Lead',
        onSelect: () => {
          setRoute('lead-management');
          setGlobalSearch('');
        },
      }));
    return [...matchedApps, ...matchedLeads];
  }, [globalSearch, applications, leads]);

  const handleOpenApplication = (appId: string) => {
    setFocusedAppId(appId);
    setRoute('loan-applications');
  };

  const renderContent = () => {
    switch (route) {
      case 'dashboard':
        return (
          <OperationsDashboard
            onOpenApplication={handleOpenApplication}
            onNavigateView={(v) => setRoute(v as AdminRoute)}
          />
        );
      case 'all-leads':
      case 'lead-management':
        return <LeadManagementView />;
      case 'applications':
      case 'loan-applications':
        return (
          <ApplicationManagementView
            initialSelectedAppId={focusedAppId}
            onClearInitialApp={() => setFocusedAppId(null)}
          />
        );
      case 'lender-partners':
        return <LenderPartnersView />;
      case 'follow-ups':
        return <FollowUpsView />;
      case 'staff-management':
        return <StaffManagementView />;
      case 'commissions':
        return <CommissionView mode="commissions" />;
      case 'disbursements':
        return <CommissionView mode="disbursements" />;
      case 'reports':
        return <ReportsAnalyticsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'roles-permissions':
        return <RolesPermissionsView />;
      case 'settings':
        return <SettingsView />;
      case 'activity-logs':
        return <ActivityLogsView />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-52px)] flex bg-[#F6F8FC]">
      {/* Left Navy Collapsible Sidebar */}
      <aside
        className={`bg-[#0B2454] text-white flex flex-col justify-between transition-all duration-200 shrink-0 ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        <div className="p-3 space-y-5 overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between px-1.5 pt-1">
            {!collapsed && <AarohanLogo variant="light" size="sm" />}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-200 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="space-y-5" aria-label="Admin CRM sidebar">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                {!collapsed && (
                  <p className="px-2.5 text-[10px] font-bold tracking-wider text-blue-300/75">
                    {group.title}
                  </p>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRoute(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#145CE5] text-white font-semibold'
                          : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* User Profile at Sidebar Bottom */}
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <img
              src={EXECUTIVE_AVATAR}
              alt="Vikramaditya Kulkarni"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/20"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">Vikramaditya Kulkarni</p>
                <p className="text-[10px] text-blue-200/80 truncate">Super Admin · Trionex India</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header */}
        <header className="h-14 bg-white border-b border-[#E2E8F0] px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs min-w-0">
            <span className="text-[#718096] font-medium whitespace-nowrap">Aarohan CRM</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
            <span className="text-[#718096] font-medium whitespace-nowrap hidden sm:inline">
              {activeMeta.group}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 hidden sm:inline" />
            <span className="font-bold text-[#0B2454] truncate">{activeMeta.label}</span>
          </div>

          {/* Search + Notifications + Profile */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative hidden md:block w-64">
              <Search className="w-3.5 h-3.5 text-[#718096] absolute left-3 top-3" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Global search (ARF ID, lead, name)..."
                className="w-full h-9 pl-8 pr-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#145CE5] focus:bg-white"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-10 bg-white border border-[#E2E8F0] rounded-xl shadow-lg py-1.5 z-40">
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={res.onSelect}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-[#EAF2FF] flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-semibold text-[#0B2454] truncate">{res.title}</span>
                      <span className="text-[10px] text-[#145CE5] shrink-0">{res.kind}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Open notifications"
                className="relative w-9 h-9 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#0B2454] hover:bg-slate-50 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#145CE5] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-11 w-80 bg-white border border-[#E2E8F0] rounded-xl shadow-xl p-3 z-40 space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
                    <span className="text-xs font-bold text-[#0B2454]">Recent Alerts</span>
                    <button
                      type="button"
                      onClick={() => {
                        setRoute('notifications');
                        setNotifOpen(false);
                      }}
                      className="text-[11px] font-semibold text-[#145CE5] cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  {notifications.slice(0, 4).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="w-full text-left p-2 rounded-lg hover:bg-[#F8FAFC] text-xs cursor-pointer"
                    >
                      <p className="font-semibold text-[#0B2454]">{n.title}</p>
                      <p className="text-[11px] text-[#718096] line-clamp-2">{n.message}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="h-9 px-2.5 rounded-lg border border-[#E2E8F0] flex items-center gap-2 hover:bg-slate-50 cursor-pointer"
              >
                <img
                  src={EXECUTIVE_AVATAR}
                  alt="Admin"
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-md object-cover"
                />
                <span className="text-xs font-semibold text-[#0B2454] hidden sm:inline">
                  Vikram Kulkarni
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#718096]" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-11 w-52 bg-white border border-[#E2E8F0] rounded-xl shadow-xl py-1.5 z-40 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setRoute('settings');
                      setProfileOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#F8FAFC] text-[#14213D] cursor-pointer"
                  >
                    Platform Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoute('roles-permissions');
                      setProfileOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#F8FAFC] text-[#14213D] cursor-pointer"
                  >
                    Roles & Permissions
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPortalMode('executive');
                      setProfileOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#F8FAFC] text-[#145CE5] font-semibold cursor-pointer"
                  >
                    Switch to Staff Portal
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Module Content */}
        <main className="p-6 flex-1 max-w-[1440px] w-full mx-auto">{renderContent()}</main>
      </div>
    </div>
  );
};
