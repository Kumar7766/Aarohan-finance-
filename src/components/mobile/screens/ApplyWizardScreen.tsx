import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, CheckCircle2, FileCheck2, Info, Save, ShieldCheck } from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { LoanCategoryId } from '../../../types/fintech';
import { formatINR, LOAN_CATEGORY_LABELS } from '../../../lib/utils';

const applicationSchema = z.object({
  loanCategory: z.enum(['personal', 'home', 'business', 'vehicle', 'education', 'lap']),
  requestedAmount: z.number().min(50000, 'Minimum ₹50,000').max(100000000, 'Maximum ₹10 Crore'),
  preferredTenureYears: z.number().min(1).max(30),
  fullName: z.string().min(2, 'Enter full name as per PAN'),
  dob: z.string().min(4, 'Enter date of birth'),
  phone: z.string().min(10, 'Enter valid mobile number'),
  email: z.string().email('Enter valid email address'),
  address: z.string().min(8, 'Enter complete residential address'),
  employmentType: z.enum(['Salaried', 'Self-Employed', 'Business Owner']),
  monthlyIncome: z.number().min(15000, 'Minimum ₹15,000/month'),
  employerOrBusiness: z.string().min(2, 'Enter company or business name'),
  workExperienceYears: z.number().min(0).max(50),
  loanPurpose: z.string().min(4, 'Briefly specify loan purpose'),
  existingEmi: z.number().min(0),
  docsAcknowledged: z.boolean().refine((v) => v, 'Please acknowledge required document checklist'),
  consentAccepted: z.boolean().refine((v) => v, 'Explicit customer consent is required'),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

interface ApplyWizardScreenProps {
  preselectedLoan?: LoanCategoryId | null;
  onSubmitted: (appId: string) => void;
}

export const ApplyWizardScreen: React.FC<ApplyWizardScreenProps> = ({
  preselectedLoan,
  onSubmitted,
}) => {
  const {
    customerUser,
    applicationDraft,
    saveApplicationDraft,
    submitCustomerApplication,
    loanProducts,
  } = useAarohan();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      loanCategory: preselectedLoan ?? applicationDraft?.loanCategory ?? 'personal',
      requestedAmount: applicationDraft?.requestedAmount ?? 600000,
      preferredTenureYears: applicationDraft?.preferredTenureYears ?? 4,
      fullName: applicationDraft?.fullName ?? customerUser.name,
      dob: applicationDraft?.dob ?? '1993-07-18',
      phone: applicationDraft?.phone ?? customerUser.phone,
      email: applicationDraft?.email ?? customerUser.email,
      address: applicationDraft?.address ?? 'Baner Road, Pune, Maharashtra 411045',
      employmentType: applicationDraft?.employmentType ?? 'Salaried',
      monthlyIncome: applicationDraft?.monthlyIncome ?? 95000,
      employerOrBusiness: applicationDraft?.employerOrBusiness ?? 'Tech Mahindra Ltd.',
      workExperienceYears: applicationDraft?.workExperienceYears ?? 5,
      loanPurpose: applicationDraft?.loanPurpose ?? 'Personal family requirement',
      existingEmi: applicationDraft?.existingEmi ?? 10000,
      docsAcknowledged: false,
      consentAccepted: false,
    },
    mode: 'onTouched',
  });

  useEffect(() => {
    if (preselectedLoan) {
      form.setValue('loanCategory', preselectedLoan);
    }
  }, [preselectedLoan, form]);

  const values = form.watch();
  const activeProduct = loanProducts.find((p) => p.id === values.loanCategory);

  const stepFields: Record<number, (keyof ApplicationFormValues)[]> = {
    1: ['loanCategory', 'requestedAmount', 'preferredTenureYears'],
    2: ['fullName', 'dob', 'phone', 'email', 'address'],
    3: ['employmentType', 'monthlyIncome', 'employerOrBusiness', 'workExperienceYears'],
    4: ['loanPurpose', 'existingEmi', 'docsAcknowledged', 'consentAccepted'],
  };

  const handleNext = async () => {
    const fields = stepFields[step];
    const valid = await form.trigger(fields);
    if (valid) {
      setStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5);
    }
  };

  const handleSaveDraft = () => {
    saveApplicationDraft({
      loanCategory: values.loanCategory,
      requestedAmount: values.requestedAmount,
      preferredTenureYears: values.preferredTenureYears,
      fullName: values.fullName,
      dob: values.dob,
      phone: values.phone,
      email: values.email,
      address: values.address,
      employmentType: values.employmentType,
      monthlyIncome: values.monthlyIncome,
      employerOrBusiness: values.employerOrBusiness,
      workExperienceYears: values.workExperienceYears,
      loanPurpose: values.loanPurpose,
      existingEmi: values.existingEmi,
    });
  };

  const onSubmit = (data: ApplicationFormValues) => {
    const newId = submitCustomerApplication({
      customerName: data.fullName,
      phone: data.phone,
      email: data.email,
      dob: data.dob,
      address: data.address,
      loanCategory: data.loanCategory,
      requestedAmount: data.requestedAmount,
      preferredTenureYears: data.preferredTenureYears,
      employmentType: data.employmentType,
      monthlyIncome: data.monthlyIncome,
      employerOrBusiness: data.employerOrBusiness,
      workExperienceYears: data.workExperienceYears,
      loanPurpose: data.loanPurpose,
      existingEmi: data.existingEmi,
      consentAccepted: data.consentAccepted,
    });
    onSubmitted(newId);
  };

  const stepTitles = [
    '1. Loan Selection',
    '2. Personal Details',
    '3. Employment Details',
    '4. Additional Info',
    '5. Final Review',
  ];

  const err = form.formState.errors;

  return (
    <div className="bg-[#F6F8FC] min-h-full pb-8">
      <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-[#0B2454]">Loan Application</h1>
            <p className="text-[11px] text-[#718096]">{stepTitles[step - 1]}</p>
          </div>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#0B2454] hover:bg-slate-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#145CE5]" />
            <span>Save Draft</span>
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="grid grid-cols-5 gap-1.5 mt-3">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? 'bg-[#145CE5]' : 'bg-[#E2E8F0]'
              }`}
            />
          ))}
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="p-4 space-y-4">
        {step === 1 && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1.5">
                Loan Category
              </label>
              <select
                {...form.register('loanCategory')}
                className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#145CE5]"
              >
                {Object.entries(LOAN_CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1.5">
                Required Loan Amount (₹)
              </label>
              <input
                type="number"
                {...form.register('requestedAmount', { valueAsNumber: true })}
                className="w-full h-11 px-3.5 text-sm font-semibold tabular-nums border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
              {err.requestedAmount && (
                <p className="text-[11px] text-[#DC5252] mt-1">{err.requestedAmount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1.5">
                Preferred Tenure (Years)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                {...form.register('preferredTenureYears', { valueAsNumber: true })}
                className="w-full h-11 px-3.5 text-sm font-semibold tabular-nums border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
            </div>

            {activeProduct && (
              <div className="p-3 rounded-xl bg-[#EAF2FF] border border-[#C5DAFF] text-[11px] text-[#0B2454]">
                <p className="font-semibold">{activeProduct.title} Benchmark</p>
                <p className="text-[#475569] mt-0.5 tabular-nums">
                  {activeProduct.indicativeRateRange} · {activeProduct.maxAmountLabel}
                </p>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Full Name</label>
              <input
                type="text"
                {...form.register('fullName')}
                className="w-full h-11 px-3.5 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
              {err.fullName && <p className="text-[11px] text-[#DC5252] mt-1">{err.fullName.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B2454] mb-1">Date of Birth</label>
                <input
                  type="date"
                  {...form.register('dob')}
                  className="w-full h-11 px-3 text-xs border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B2454] mb-1">Mobile Number</label>
                <input
                  type="tel"
                  {...form.register('phone')}
                  className="w-full h-11 px-3 text-xs tabular-nums border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">Email Address</label>
              <input
                type="email"
                {...form.register('email')}
                className="w-full h-11 px-3.5 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
              {err.email && <p className="text-[11px] text-[#DC5252] mt-1">{err.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Current Residential Address
              </label>
              <textarea
                rows={3}
                {...form.register('address')}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
              {err.address && <p className="text-[11px] text-[#DC5252] mt-1">{err.address.message}</p>}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Employment Type
              </label>
              <select
                {...form.register('employmentType')}
                className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#145CE5]"
              >
                <option value="Salaried">Salaried</option>
                <option value="Self-Employed">Self-Employed Professional</option>
                <option value="Business Owner">Business Owner / MSME</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Net Monthly Income (₹)
              </label>
              <input
                type="number"
                {...form.register('monthlyIncome', { valueAsNumber: true })}
                className="w-full h-11 px-3.5 text-sm font-semibold tabular-nums border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
              {err.monthlyIncome && (
                <p className="text-[11px] text-[#DC5252] mt-1">{err.monthlyIncome.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Employer / Business Name
              </label>
              <input
                type="text"
                {...form.register('employerOrBusiness')}
                className="w-full h-11 px-3.5 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
              {err.employerOrBusiness && (
                <p className="text-[11px] text-[#DC5252] mt-1">{err.employerOrBusiness.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Work / Business Vintage (Years)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                {...form.register('workExperienceYears', { valueAsNumber: true })}
                className="w-full h-11 px-3.5 text-sm tabular-nums border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Purpose of Loan
              </label>
              <input
                type="text"
                {...form.register('loanPurpose')}
                className="w-full h-11 px-3.5 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
              {err.loanPurpose && (
                <p className="text-[11px] text-[#DC5252] mt-1">{err.loanPurpose.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2454] mb-1">
                Existing Monthly Loan EMIs (₹)
              </label>
              <input
                type="number"
                min={0}
                {...form.register('existingEmi', { valueAsNumber: true })}
                className="w-full h-11 px-3.5 text-sm tabular-nums border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
              />
            </div>

            {activeProduct && (
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                <p className="text-xs font-bold text-[#0B2454] flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-[#145CE5]" />
                  <span>Typical Document Requirements</span>
                </p>
                {activeProduct.requiredDocs.map((d) => (
                  <p key={d} className="text-[11px] text-[#475569]">
                    • {d}
                  </p>
                ))}
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                {...form.register('docsAcknowledged')}
                className="mt-0.5 w-4 h-4 accent-[#145CE5]"
              />
              <span>
                I understand I will need to upload KYC and income verification documents after submission.
              </span>
            </label>
            {err.docsAcknowledged && (
              <p className="text-[11px] text-[#DC5252]">{err.docsAcknowledged.message}</p>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                {...form.register('consentAccepted')}
                className="mt-0.5 w-4 h-4 accent-[#145CE5]"
              />
              <span>
                I authorize Aarohan Finance (Trionex India) to verify my details and share this file with authorized RBI-regulated lender partners. I understand submission is not loan approval.
              </span>
            </label>
            {err.consentAccepted && (
              <p className="text-[11px] text-[#DC5252]">{err.consentAccepted.message}</p>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-bold text-[#0B2454]">Review Your Enquiry Details</h2>
              <div className="divide-y divide-[#F1F5F9] text-xs">
                <div className="py-2 flex justify-between">
                  <span className="text-[#718096]">Loan Category</span>
                  <span className="font-semibold text-[#0B2454]">
                    {LOAN_CATEGORY_LABELS[values.loanCategory]}
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-[#718096]">Requested Amount</span>
                  <span className="font-bold text-[#145CE5] tabular-nums">
                    {formatINR(values.requestedAmount)}
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-[#718096]">Preferred Tenure</span>
                  <span className="font-semibold text-[#0B2454] tabular-nums">
                    {values.preferredTenureYears} Years
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-[#718096]">Applicant</span>
                  <span className="font-semibold text-[#0B2454]">{values.fullName}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-[#718096]">Employment</span>
                  <span className="font-semibold text-[#0B2454]">
                    {values.employmentType} · {values.employerOrBusiness}
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-[#718096]">Monthly Income</span>
                  <span className="font-semibold text-[#0B2454] tabular-nums">
                    {formatINR(values.monthlyIncome)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#EAF2FF] border border-[#C5DAFF] rounded-2xl p-3.5 flex items-start gap-2.5 text-[11px] text-[#0B2454]">
              <Info className="w-4 h-4 text-[#145CE5] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Submitting this application initiates consultancy verification and partner matching. Final loan sanction, interest rate, and disbursement are decided solely by the authorized lender.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center gap-3 pt-1">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5)}
              className="min-h-[48px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B2454] flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}
          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 min-h-[48px] rounded-xl bg-[#145CE5] hover:bg-[#0F49B8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl bg-[#0B2454] hover:bg-[#145CE5] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Application</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#718096]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A]" />
          <span>Protected by Aarohan Consent & Audit Protocol</span>
        </div>
      </form>
    </div>
  );
};
