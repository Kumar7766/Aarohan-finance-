import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_APPLICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COMMISSIONS,
  INITIAL_DOCUMENTS,
  INITIAL_FOLLOWUPS,
  INITIAL_LEADS,
  INITIAL_LENDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_STAFF,
  LOAN_PRODUCTS,
} from '../data/mockData';
import {
  AppNotification,
  ApplicationStage,
  AuditLogEntry,
  CommissionRecord,
  CustomerDocument,
  FollowUpItem,
  Lead,
  LeadStatus,
  LenderPartner,
  LoanApplication,
  LoanCategoryId,
  LoanProduct,
  PortalMode,
  StaffMember,
} from '../types/fintech';
import { toast } from 'sonner';

interface CustomerUser {
  name: string;
  phone: string;
  email: string;
  city: string;
  consentBureau: boolean;
  consentWhatsapp: boolean;
}

interface ApplicationDraft {
  loanCategory?: LoanCategoryId;
  requestedAmount?: number;
  preferredTenureYears?: number;
  fullName?: string;
  dob?: string;
  phone?: string;
  email?: string;
  address?: string;
  employmentType?: 'Salaried' | 'Self-Employed' | 'Business Owner';
  monthlyIncome?: number;
  employerOrBusiness?: string;
  workExperienceYears?: number;
  loanPurpose?: string;
  existingEmi?: number;
}

interface AarohanContextValue {
  portalMode: PortalMode;
  setPortalMode: (mode: PortalMode) => void;
  loanProducts: LoanProduct[];
  leads: Lead[];
  applications: LoanApplication[];
  lenders: LenderPartner[];
  staff: StaffMember[];
  followUps: FollowUpItem[];
  commissions: CommissionRecord[];
  documents: CustomerDocument[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  customerUser: CustomerUser;
  setCustomerUser: React.Dispatch<React.SetStateAction<CustomerUser>>;
  applicationDraft: ApplicationDraft | null;
  saveApplicationDraft: (draft: ApplicationDraft) => void;
  clearApplicationDraft: () => void;

  // Actions
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'notes'>) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  assignLeadExecutive: (leadId: string, executiveId: string) => void;
  addLeadNote: (leadId: string, author: string, text: string) => void;
  convertLeadToApplication: (leadId: string) => string | null;

  submitCustomerApplication: (
    payload: Omit<
      LoanApplication,
      | 'id'
      | 'submittedAt'
      | 'lastUpdatedAt'
      | 'status'
      | 'assignedExecutiveId'
      | 'pendingDocuments'
      | 'nextActionRequired'
      | 'internalNotes'
      | 'timeline'
      | 'consentTimestamp'
    >
  ) => string;
  updateApplicationStatus: (
    appId: string,
    status: ApplicationStage,
    actor: string,
    note?: string
  ) => void;
  assignApplicationExecutive: (appId: string, executiveId: string, actor: string) => void;
  forwardApplicationToLender: (
    appId: string,
    lenderId: string,
    lenderRef: string,
    actor: string
  ) => void;
  recordLenderResponse: (
    appId: string,
    decision: 'Approved' | 'Rejected' | 'Lender Review',
    sanctionedAmount?: number,
    offeredRate?: string,
    remarks?: string,
    actor?: string
  ) => void;
  addApplicationNote: (appId: string, author: string, text: string) => void;

  uploadDocument: (
    docId: string,
    fileName: string,
    fileType: 'pdf' | 'image',
    previewUrl?: string
  ) => void;
  verifyDocument: (
    docId: string,
    status: 'Verified' | 'Re-upload Required',
    verifier: string,
    remarks?: string
  ) => void;

  addLender: (lender: Omit<LenderPartner, 'id'>) => void;
  updateLender: (lender: LenderPartner) => void;
  toggleLenderActive: (lenderId: string) => void;

  addFollowUp: (fu: Omit<FollowUpItem, 'id' | 'completed'>) => void;
  toggleFollowUpComplete: (fuId: string) => void;

  addStaffMember: (member: Omit<StaffMember, 'id' | 'joinedAt'>) => void;
  toggleStaffActive: (staffId: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  settleCommission: (commissionId: string, utr: string) => void;
}

const AarohanContext = createContext<AarohanContextValue | undefined>(undefined);

export const AarohanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [portalMode, setPortalMode] = useState<PortalMode>('mobile');
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [applications, setApplications] = useState<LoanApplication[]>(INITIAL_APPLICATIONS);
  const [lenders, setLenders] = useState<LenderPartner[]>(INITIAL_LENDERS);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [followUps, setFollowUps] = useState<FollowUpItem[]>(INITIAL_FOLLOWUPS);
  const [commissions, setCommissions] = useState<CommissionRecord[]>(INITIAL_COMMISSIONS);
  const [documents, setDocuments] = useState<CustomerDocument[]>(INITIAL_DOCUMENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [applicationDraft, setApplicationDraft] = useState<ApplicationDraft | null>(null);

  const [customerUser, setCustomerUser] = useState<CustomerUser>({
    name: 'Aarav Mehta',
    phone: '+91 98204 51209',
    email: 'aarav.mehta@example.in',
    city: 'Pune, Maharashtra',
    consentBureau: true,
    consentWhatsapp: true,
  });

  const appendAudit = (
    actor: string,
    role: string,
    action: string,
    targetId: string,
    details: string
  ) => {
    const now = new Date().toLocaleString('en-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    setAuditLogs((prev) => [
      { id: `aud-${Date.now()}`, timestamp: now, actor, role, action, targetId, details },
      ...prev,
    ]);
  };

  const pushNotification = (
    type: AppNotification['type'],
    title: string,
    message: string,
    audience: AppNotification['audience'] = 'all',
    relatedId?: string
  ) => {
    setNotifications((prev) => [
      {
        id: `nt-${Date.now()}`,
        type,
        title,
        message,
        timestamp: 'Just now',
        read: false,
        audience,
        relatedId,
      },
      ...prev,
    ]);
  };

  const saveApplicationDraft = (draft: ApplicationDraft) => {
    setApplicationDraft(draft);
    toast.success('Application draft saved locally');
  };

  const clearApplicationDraft = () => setApplicationDraft(null);

  const addLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'notes'>) => {
    const id = `LD-${Math.floor(9050 + Math.random() * 900)}`;
    const newLead: Lead = {
      ...leadData,
      id,
      createdAt: '2026-11-26',
      notes: [],
    };
    setLeads((prev) => [newLead, ...prev]);
    const exec = staff.find((s) => s.id === leadData.assignedExecutiveId)?.name ?? 'Operations';
    pushNotification(
      'New lead assigned',
      `New lead ${leadData.name} (${id})`,
      `Assigned to ${exec}.`,
      'admin',
      id
    );
    appendAudit('Ananya Sharma', 'Operations Manager', 'Created Lead', id, `Added lead for ${leadData.name}`);
    toast.success(`Lead ${id} added`);
  };

  const updateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
    appendAudit('Operations User', 'CRM Staff', 'Updated Lead Status', leadId, `Changed status to ${status}`);
    toast.success(`Lead ${leadId} moved to ${status}`);
  };

  const assignLeadExecutive = (leadId: string, executiveId: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, assignedExecutiveId: executiveId } : l))
    );
    const execName = staff.find((s) => s.id === executiveId)?.name ?? 'Executive';
    appendAudit('Ananya Sharma', 'Operations Manager', 'Assigned Lead', leadId, `Assigned to ${execName}`);
    toast.success(`Lead assigned to ${execName}`);
  };

  const addLeadNote = (leadId: string, author: string, text: string) => {
    const note = {
      id: `ln-${Date.now()}`,
      author,
      text,
      createdAt: 'Just now',
    };
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, notes: [note, ...l.notes] } : l))
    );
    toast.success('Internal note added');
  };

  const convertLeadToApplication = (leadId: string): string | null => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return null;
    const appId = `ARF-2026-00${Math.floor(130 + Math.random() * 800)}`;
    const newApp: LoanApplication = {
      id: appId,
      customerName: lead.name,
      phone: lead.phone,
      email: lead.email,
      dob: '1992-01-15',
      address: `${lead.city}, India`,
      loanCategory: lead.loanCategory,
      requestedAmount: lead.requestedAmount,
      preferredTenureYears: 5,
      employmentType: lead.employmentType,
      monthlyIncome: lead.monthlyIncome,
      employerOrBusiness: 'Verified via Lead Intake',
      workExperienceYears: 4,
      loanPurpose: 'Converted from CRM Lead',
      existingEmi: 0,
      consentAccepted: true,
      consentTimestamp: '2026-11-26 11:10 PM',
      submittedAt: '2026-11-26',
      lastUpdatedAt: '2026-11-26',
      status: 'Initial Verification',
      assignedExecutiveId: lead.assignedExecutiveId,
      pendingDocuments: ['PAN & Aadhaar KYC', 'Latest 6 Months Bank Statement'],
      nextActionRequired: 'Collect initial KYC and income documents from customer.',
      internalNotes: [],
      timeline: [
        {
          stage: 'Application Submitted',
          completed: true,
          timestamp: '26 Nov 2026',
          note: `Converted from Lead ${lead.id}.`,
          actor: 'Aarohan CRM',
        },
        {
          stage: 'Initial Verification',
          completed: false,
          current: true,
          note: 'Awaiting KYC and financial document upload.',
        },
        { stage: 'Partner Received', completed: false, note: 'Pending lender handoff.' },
        { stage: 'Lender Review', completed: false, note: 'Pending underwriting.' },
        { stage: 'Final Decision', completed: false, note: 'Determined by authorized lender.' },
        { stage: 'Disbursement', completed: false, note: 'Upon lender sanction.' },
      ],
    };
    setApplications((prev) => [newApp, ...prev]);
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: 'Converted' } : l)));
    appendAudit('Ananya Sharma', 'Operations Manager', 'Converted Lead', appId, `Lead ${leadId} converted to ${appId}`);
    toast.success(`Converted to Application ${appId}`);
    return appId;
  };

  const submitCustomerApplication: AarohanContextValue['submitCustomerApplication'] = (payload) => {
    const appId = `ARF-2026-00${Math.floor(135 + Math.random() * 850)}`;
    const nowStr = '26 Nov 2026, 11:08 PM';
    const newApp: LoanApplication = {
      ...payload,
      id: appId,
      consentTimestamp: nowStr,
      submittedAt: '2026-11-26',
      lastUpdatedAt: '2026-11-26',
      status: 'Application Submitted',
      assignedExecutiveId: 'st-3',
      pendingDocuments: ['PAN Card', 'Last 6 Months Bank Statement'],
      nextActionRequired: 'Upload requested KYC & income statements for consultancy verification.',
      internalNotes: [],
      timeline: [
        {
          stage: 'Application Submitted',
          completed: true,
          current: true,
          timestamp: nowStr,
          note: 'Application submitted via Aarohan Customer App with explicit consent.',
          actor: payload.customerName,
        },
        {
          stage: 'Initial Verification',
          completed: false,
          note: 'Assigned to Arjun Deshmukh for initial document check.',
        },
        { stage: 'Partner Received', completed: false, note: 'Pending partner selection.' },
        { stage: 'Lender Review', completed: false, note: 'Pending underwriting review.' },
        { stage: 'Final Decision', completed: false, note: 'Sanction decision rests with authorized lender.' },
        { stage: 'Disbursement', completed: false, note: 'Direct disbursement by lender.' },
      ],
    };

    setApplications((prev) => [newApp, ...prev]);
    setDocuments((prev) => [
      {
        id: `doc-${Date.now()}-1`,
        applicationId: appId,
        name: 'PAN Card (Identity Proof)',
        category: 'Identity',
        status: 'Requested',
      },
      {
        id: `doc-${Date.now()}-2`,
        applicationId: appId,
        name: 'Last 6 Months Bank Statement',
        category: 'Income',
        status: 'Requested',
      },
      ...prev,
    ]);
    pushNotification(
      'Application submitted',
      `Application ${appId} submitted`,
      `${payload.customerName} submitted a loan enquiry. Initial verification queued.`,
      'all',
      appId
    );
    appendAudit(
      payload.customerName,
      'Customer',
      'Submitted Application',
      appId,
      `Submitted ${payload.loanCategory} application for ₹${payload.requestedAmount.toLocaleString('en-IN')}`
    );
    setApplicationDraft(null);
    toast.success(`Application ${appId} submitted for consultancy review`);
    return appId;
  };

  const updateApplicationStatus = (
    appId: string,
    status: ApplicationStage,
    actor: string,
    note?: string
  ) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        const stageOrder: Record<ApplicationStage, number> = {
          'Application Submitted': 0,
          'Initial Verification': 1,
          'Partner Received': 2,
          'Lender Review': 3,
          Approved: 4,
          Rejected: 4,
          Disbursed: 5,
        };
        const idx = stageOrder[status];
        const updatedTimeline = app.timeline.map((ev, i) => ({
          ...ev,
          completed: i < idx || (i === idx && (status === 'Disbursed' || status === 'Approved' || status === 'Rejected')),
          current: i === idx,
          timestamp: i === idx ? '26 Nov 2026' : ev.timestamp,
          note: i === idx && note ? note : ev.note,
          actor: i === idx ? actor : ev.actor,
        }));
        return {
          ...app,
          status,
          lastUpdatedAt: '2026-11-26',
          timeline: updatedTimeline,
        };
      })
    );
    pushNotification(
      'Application status changed',
      `${appId} status updated to ${status}`,
      note || `Updated by ${actor}.`,
      'all',
      appId
    );
    appendAudit(actor, 'Staff', 'Updated Application Status', appId, `Status changed to ${status}`);
    toast.success(`${appId} updated to ${status}`);
  };

  const assignApplicationExecutive = (appId: string, executiveId: string, actor: string) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, assignedExecutiveId: executiveId } : a))
    );
    const execName = staff.find((s) => s.id === executiveId)?.name ?? 'Executive';
    appendAudit(actor, 'Operations Manager', 'Assigned Executive', appId, `Assigned to ${execName}`);
    toast.success(`Assigned ${appId} to ${execName}`);
  };

  const forwardApplicationToLender = (
    appId: string,
    lenderId: string,
    lenderRef: string,
    actor: string
  ) => {
    const lender = lenders.find((l) => l.id === lenderId);
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        const updatedTimeline = app.timeline.map((ev, i) => {
          if (i < 2) return { ...ev, completed: true, current: false };
          if (i === 2) {
            return {
              ...ev,
              completed: true,
              current: true,
              timestamp: '26 Nov 2026',
              note: `Forwarded to ${lender?.name ?? 'Lender Partner'} (Ref: ${lenderRef}).`,
              actor,
            };
          }
          return { ...ev, current: false };
        });
        return {
          ...app,
          lenderPartnerId: lenderId,
          lenderReferenceId: lenderRef,
          status: 'Partner Received',
          lastUpdatedAt: '2026-11-26',
          nextActionRequired: `Awaiting underwriting response from ${lender?.name ?? 'Partner'}.`,
          timeline: updatedTimeline,
        };
      })
    );
    pushNotification(
      'Application status changed',
      `Forwarded ${appId} to ${lender?.name}`,
      `Partner Ref: ${lenderRef}`,
      'all',
      appId
    );
    appendAudit(
      actor,
      'Operations',
      'Forwarded to Lender Partner',
      appId,
      `Handed off to ${lender?.name} (${lenderRef})`
    );
    toast.success(`Application forwarded to ${lender?.name}`);
  };

  const recordLenderResponse = (
    appId: string,
    decision: 'Approved' | 'Rejected' | 'Lender Review',
    sanctionedAmount?: number,
    offeredRate?: string,
    remarks?: string,
    actor = 'Lender Partner Desk'
  ) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        const idx = decision === 'Lender Review' ? 3 : 4;
        const updatedTimeline = app.timeline.map((ev, i) => ({
          ...ev,
          completed: i < idx || (i === 4 && (decision === 'Approved' || decision === 'Rejected')),
          current: i === idx,
          timestamp: i === idx ? '26 Nov 2026' : ev.timestamp,
          note:
            i === idx
              ? remarks ||
                (decision === 'Approved'
                  ? `Sanctioned ₹${(sanctionedAmount ?? app.requestedAmount).toLocaleString('en-IN')} at ${offeredRate ?? 'Lender ROI'}.`
                  : `Decision recorded: ${decision}.`)
              : ev.note,
          actor: i === idx ? actor : ev.actor,
        }));
        return {
          ...app,
          status: decision,
          lenderSanctionedAmount: sanctionedAmount ?? app.lenderSanctionedAmount,
          lenderOfferedRate: offeredRate ?? app.lenderOfferedRate,
          lenderRemarks: remarks ?? app.lenderRemarks,
          lastUpdatedAt: '2026-11-26',
          nextActionRequired:
            decision === 'Approved'
              ? 'Review lender sanction letter & complete agreement execution.'
              : decision === 'Rejected'
              ? 'Review lender feedback and explore alternate lender fit.'
              : 'Lender underwriting query in progress.',
          timeline: updatedTimeline,
        };
      })
    );
    pushNotification(
      'Lender response received',
      `Lender decision on ${appId}: ${decision}`,
      remarks || `Updated by ${actor}.`,
      'all',
      appId
    );
    appendAudit(actor, 'Lender Partner', 'Recorded Lender Response', appId, `${decision}: ${remarks ?? ''}`);
    toast.success(`Lender response recorded for ${appId}`);
  };

  const addApplicationNote = (appId: string, author: string, text: string) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              internalNotes: [
                { id: `an-${Date.now()}`, author, text, createdAt: 'Just now' },
                ...app.internalNotes,
              ],
            }
          : app
      )
    );
    toast.success('Internal remark saved');
  };

  const uploadDocument = (
    docId: string,
    fileName: string,
    fileType: 'pdf' | 'image',
    previewUrl?: string
  ) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              fileName,
              fileType,
              previewUrl,
              status: 'Uploaded',
              uploadedAt: '26 Nov 2026',
            }
          : d
      )
    );
    const doc = documents.find((d) => d.id === docId);
    if (doc) {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === doc.applicationId
            ? {
                ...app,
                pendingDocuments: app.pendingDocuments.filter(
                  (name) => !name.toLowerCase().includes(doc.name.split(' ')[0].toLowerCase())
                ),
              }
            : app
        )
      );
      appendAudit('Aarav Mehta', 'Customer', 'Uploaded Document', doc.applicationId, `Uploaded ${fileName}`);
    }
    toast.success(`Uploaded ${fileName} securely`);
  };

  const verifyDocument = (
    docId: string,
    status: 'Verified' | 'Re-upload Required',
    verifier: string,
    remarks?: string
  ) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId ? { ...d, status, verifiedBy: verifier, remarks } : d
      )
    );
    toast.success(`Document marked as ${status}`);
  };

  const addLender = (lender: Omit<LenderPartner, 'id'>) => {
    const newLender: LenderPartner = { ...lender, id: `lnd-${Date.now()}` };
    setLenders((prev) => [newLender, ...prev]);
    appendAudit('Vikramaditya Kulkarni', 'Super Admin', 'Added Lender Partner', newLender.partnerCode, lender.name);
    toast.success(`${lender.name} added to partner directory`);
  };

  const updateLender = (lender: LenderPartner) => {
    setLenders((prev) => prev.map((l) => (l.id === lender.id ? lender : l)));
    toast.success(`${lender.name} updated`);
  };

  const toggleLenderActive = (lenderId: string) => {
    setLenders((prev) =>
      prev.map((l) => (l.id === lenderId ? { ...l, active: !l.active } : l))
    );
    toast.success('Lender status updated');
  };

  const addFollowUp = (fu: Omit<FollowUpItem, 'id' | 'completed'>) => {
    setFollowUps((prev) => [{ ...fu, id: `fu-${Date.now()}`, completed: false }, ...prev]);
    toast.success(`Follow-up scheduled for ${fu.customerName}`);
  };

  const toggleFollowUpComplete = (fuId: string) => {
    setFollowUps((prev) =>
      prev.map((f) => (f.id === fuId ? { ...f, completed: !f.completed } : f))
    );
    toast.success('Follow-up status updated');
  };

  const addStaffMember = (member: Omit<StaffMember, 'id' | 'joinedAt'>) => {
    setStaff((prev) => [
      { ...member, id: `st-${Date.now()}`, joinedAt: '2026-11-26' },
      ...prev,
    ]);
    toast.success(`${member.name} added to team`);
  };

  const toggleStaffActive = (staffId: string) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s))
    );
    toast.success('Staff account status updated');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const settleCommission = (commissionId: string, utr: string) => {
    setCommissions((prev) =>
      prev.map((c) =>
        c.id === commissionId
          ? { ...c, status: 'Settled', settledDate: '2026-11-26', utrNumber: utr }
          : c
      )
    );
    pushNotification(
      'Commission received',
      `Commission ${commissionId} settled`,
      `UTR ${utr} recorded in ledger.`,
      'admin',
      commissionId
    );
    appendAudit('Rohan Chatterjee', 'Finance', 'Settled Commission', commissionId, `Recorded UTR ${utr}`);
    toast.success(`Commission ${commissionId} marked Settled`);
  };

  return (
    <AarohanContext.Provider
      value={{
        portalMode,
        setPortalMode,
        loanProducts: LOAN_PRODUCTS,
        leads,
        applications,
        lenders,
        staff,
        followUps,
        commissions,
        documents,
        notifications,
        auditLogs,
        customerUser,
        setCustomerUser,
        applicationDraft,
        saveApplicationDraft,
        clearApplicationDraft,
        addLead,
        updateLeadStatus,
        assignLeadExecutive,
        addLeadNote,
        convertLeadToApplication,
        submitCustomerApplication,
        updateApplicationStatus,
        assignApplicationExecutive,
        forwardApplicationToLender,
        recordLenderResponse,
        addApplicationNote,
        uploadDocument,
        verifyDocument,
        addLender,
        updateLender,
        toggleLenderActive,
        addFollowUp,
        toggleFollowUpComplete,
        addStaffMember,
        toggleStaffActive,
        markNotificationRead,
        markAllNotificationsRead,
        settleCommission,
      }}
    >
      {children}
    </AarohanContext.Provider>
  );
};

export function useAarohan() {
  const ctx = useContext(AarohanContext);
  if (!ctx) throw new Error('useAarohan must be used inside AarohanProvider');
  return ctx;
}
