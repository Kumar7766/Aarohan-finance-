export type PortalMode = 'mobile' | 'admin' | 'executive' | 'lender';

export type LoanCategoryId =
  | 'personal'
  | 'home'
  | 'business'
  | 'vehicle'
  | 'education'
  | 'lap';

export interface LoanProduct {
  id: LoanCategoryId;
  title: string;
  shortDesc: string;
  fullDesc: string;
  indicativeRateRange: string;
  maxAmountLabel: string;
  tenureRange: string;
  processingTime: string;
  bannerImage?: string;
  eligibility: string[];
  requiredDocs: string[];
  highlights: string[];
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Documents Pending'
  | 'Application Submitted'
  | 'Partner Review'
  | 'Converted'
  | 'Closed';

export interface LeadNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  loanCategory: LoanCategoryId;
  requestedAmount: number;
  monthlyIncome: number;
  employmentType: 'Salaried' | 'Self-Employed' | 'Business Owner';
  source: 'Mobile App' | 'Website' | 'Partner Referral' | 'Campaign' | 'Walk-in';
  status: LeadStatus;
  assignedExecutiveId: string;
  createdAt: string;
  nextFollowUp?: string;
  notes: LeadNote[];
}

export type ApplicationStage =
  | 'Application Submitted'
  | 'Initial Verification'
  | 'Partner Received'
  | 'Lender Review'
  | 'Approved'
  | 'Rejected'
  | 'Disbursed';

export interface ApplicationTimelineEvent {
  stage: string;
  completed: boolean;
  current?: boolean;
  timestamp?: string;
  note: string;
  actor?: string;
}

export interface CustomerDocument {
  id: string;
  applicationId: string;
  name: string;
  category: 'Identity' | 'Income' | 'Address' | 'Property / Collateral' | 'Academic';
  fileName?: string;
  fileType?: 'pdf' | 'image';
  previewUrl?: string;
  status: 'Requested' | 'Uploaded' | 'Verified' | 'Re-upload Required';
  uploadedAt?: string;
  verifiedBy?: string;
  remarks?: string;
}

export interface LoanApplication {
  id: string; // e.g., ARF-2026-00124
  customerName: string;
  phone: string;
  email: string;
  dob: string;
  address: string;
  loanCategory: LoanCategoryId;
  requestedAmount: number;
  preferredTenureYears: number;
  employmentType: 'Salaried' | 'Self-Employed' | 'Business Owner';
  monthlyIncome: number;
  employerOrBusiness: string;
  workExperienceYears: number;
  loanPurpose: string;
  existingEmi: number;
  consentAccepted: boolean;
  consentTimestamp: string;
  submittedAt: string;
  lastUpdatedAt: string;
  status: ApplicationStage;
  assignedExecutiveId: string;
  lenderPartnerId?: string;
  lenderReferenceId?: string;
  lenderOfferedRate?: string;
  lenderSanctionedAmount?: number;
  lenderRemarks?: string;
  pendingDocuments: string[];
  nextActionRequired: string;
  internalNotes: LeadNote[];
  timeline: ApplicationTimelineEvent[];
}

export interface LenderPartner {
  id: string;
  name: string;
  type: 'Private Bank' | 'Public Sector Bank' | 'NBFC';
  partnerCode: string;
  active: boolean;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  supportedCategories: LoanCategoryId[];
  indicativeInterestRange: string;
  processingFeeInfo: string;
  minCibil: number;
  minMonthlyIncome: number;
  avgTurnaroundDays: number;
  commissionRatePct: number;
  approvalRatePct: number;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Super Admin' | 'Operations Manager' | 'Loan Executive' | 'Finance' | 'Compliance / Audit';
  branch: string;
  active: boolean;
  joinedAt: string;
  avatarUrl?: string;
}

export interface FollowUpItem {
  id: string;
  customerName: string;
  phone: string;
  relatedId: string; // Lead or Application ID
  relatedType: 'Lead' | 'Application';
  assignedExecutiveId: string;
  scheduledAt: string; // ISO or YYYY-MM-DD HH:mm
  bucket: 'Today' | 'Upcoming' | 'Overdue';
  notes: string;
  completed: boolean;
}

export interface CommissionRecord {
  id: string;
  applicationId: string;
  customerName: string;
  lenderPartnerId: string;
  loanCategory: LoanCategoryId;
  disbursementAmount: number;
  commissionPct: number;
  commissionAmount: number;
  status: 'Settled' | 'Pending Settlement' | 'Processing';
  expectedSettlementDate: string;
  settledDate?: string;
  utrNumber?: string;
}

export type NotificationType =
  | 'New lead assigned'
  | 'Application submitted'
  | 'Documents pending'
  | 'Lender response received'
  | 'Follow-up reminder'
  | 'Application status changed'
  | 'Commission received';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  audience: 'admin' | 'customer' | 'executive' | 'all';
  relatedId?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  targetId: string;
  details: string;
}
