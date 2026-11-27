import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { AarohanLogo } from '../../brand/AarohanLogo';
import { useAarohan } from '../../../context/AarohanContext';
import { toast } from 'sonner';

interface AuthScreenProps {
  onAuthenticated: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const { customerUser, setCustomerUser } = useAarohan();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [mobile, setMobile] = useState('9820451209');
  const [fullName, setFullName] = useState(customerUser.name);
  const [email, setEmail] = useState(customerUser.email);
  const [consent, setConsent] = useState(true);
  const [otp, setOtp] = useState(['4', '8', '2', '9', '1', '0']);
  const [resendTimer, setResendTimer] = useState(28);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (step !== 'otp' || resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [step, resendTimer]);

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const digits = mobile.replace(/\D/g, '');
    if (digits.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setErrorMsg('Please enter your full name as per PAN.');
        return;
      }
      if (!email.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
    }
    if (!consent) {
      setErrorMsg('Please accept the Privacy Policy and Terms & Conditions to proceed.');
      return;
    }
    setResendTimer(30);
    setStep('otp');
    toast.success(`Demo OTP sent to +91 ${digits}`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) {
      setErrorMsg('Enter the 6-digit verification code.');
      return;
    }
    if (mode === 'register') {
      setCustomerUser((prev) => ({
        ...prev,
        name: fullName.trim(),
        email: email.trim(),
        phone: `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`,
      }));
    }
    toast.success('Signed in to Aarohan Finance');
    onAuthenticated();
  };

  return (
    <div className="min-h-full bg-[#F6F8FC] flex flex-col justify-between px-5 py-7 relative">
      <div>
        <div className="flex items-center justify-between mb-6">
          <AarohanLogo size="sm" />
          <span className="text-[11px] font-medium text-[#718096]">Secure Login</span>
        </div>

        {step === 'form' ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
            <div className="grid grid-cols-2 p-1 bg-[#F1F5F9] rounded-xl mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className={`min-h-[40px] text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'login' ? 'bg-white text-[#0B2454] shadow-xs' : 'text-[#718096]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
                className={`min-h-[40px] text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-white text-[#0B2454] shadow-xs' : 'text-[#718096]'
                }`}
              >
                Create Account
              </button>
            </div>

            <h1 className="text-xl font-bold text-[#0B2454] leading-snug">
              {mode === 'login' ? 'Welcome back' : 'Open your loan advisory account'}
            </h1>
            <p className="text-xs text-[#718096] mt-1 mb-5">
              {mode === 'login'
                ? 'Verify your mobile number via one-time passcode.'
                : 'Register to compare lender options and track applications.'}
            </p>

            <form onSubmit={handleRequestOtp} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#14213D] mb-1.5">
                      Full Name (as per PAN)
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#718096] absolute left-3 top-3.5" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full h-11 pl-9 pr-3 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#14213D] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#718096] absolute left-3 top-3.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@domain.com"
                        className="w-full h-11 pl-9 pr-3 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-[#14213D] mb-1.5">
                  Mobile Number
                </label>
                <div className="flex items-center border border-[#CBD5E1] rounded-xl overflow-hidden focus-within:border-[#145CE5]">
                  <span className="px-3 h-11 flex items-center bg-[#F8FAFC] border-r border-[#E2E8F0] text-xs font-semibold text-[#0B2454] tabular-nums">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Phone className="w-3.5 h-3.5 text-[#718096] absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile number"
                      className="w-full h-11 pl-8 pr-3 text-sm tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] accent-[#145CE5]"
                />
                <span className="leading-relaxed">
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="text-[#145CE5] font-medium underline cursor-pointer"
                  >
                    Terms & Conditions
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="text-[#145CE5] font-medium underline cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  , and authorize Aarohan Finance to assist with loan consultancy.
                </span>
              </label>

              {errorMsg && (
                <p className="text-xs text-[#DC5252] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] bg-[#145CE5] hover:bg-[#0F49B8] text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer"
              >
                Send Verification OTP
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#145CE5] mb-4 min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Change Mobile Number
            </button>

            <h2 className="text-lg font-bold text-[#0B2454]">Verify Mobile Number</h2>
            <p className="text-xs text-[#718096] mt-1">
              Enter the 6-digit demo OTP sent to <span className="font-semibold text-[#14213D] tabular-nums">+91 {mobile}</span>.
            </p>

            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-5">
              <div className="grid grid-cols-6 gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      const next = [...otp];
                      next[idx] = val;
                      setOtp(next);
                    }}
                    className="h-12 text-center text-base font-bold tabular-nums border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#145CE5] focus:ring-2 focus:ring-[#145CE5]/20"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#718096] tabular-nums">
                  {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Did not receive OTP?'}
                </span>
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={() => {
                    setResendTimer(30);
                    toast.success('OTP re-sent (Demo code: 482910)');
                  }}
                  className="font-semibold text-[#145CE5] disabled:text-slate-400 cursor-pointer"
                >
                  Resend Code
                </button>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] bg-[#0B2454] hover:bg-[#145CE5] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify & Continue</span>
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-[#E2E8F0] space-y-2 text-[11px] text-[#718096]">
        <div className="flex items-center gap-2 text-[#14213D] font-medium">
          <Lock className="w-3.5 h-3.5 text-[#16A36A]" />
          <span>256-bit TLS Encrypted · Consent-First Architecture</span>
        </div>
        <p className="leading-relaxed">
          Aarohan Finance is a Loan Service Provider (LSP) & consultancy by Trionex India. Final credit underwriting and sanction are performed solely by RBI-regulated lender partners.
        </p>
      </div>

      {legalModal && (
        <div className="absolute inset-0 z-30 bg-[#0B2454]/50 flex items-end p-3">
          <div className="w-full bg-white rounded-2xl p-5 max-h-[82%] flex flex-col border border-[#E2E8F0] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#145CE5]" />
                <h3 className="text-sm font-bold text-[#0B2454]">
                  {legalModal === 'privacy' ? 'Privacy & Data Use Notice' : 'Terms of Consultancy'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="text-xs font-semibold text-[#145CE5] px-2 py-1 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="py-3 text-xs text-[#475569] space-y-2.5 overflow-y-auto leading-relaxed">
              <p>
                Aarohan Finance (operated by Trionex India) collects KYC, income, and contact details solely to evaluate loan eligibility and forward your file to RBI-regulated lender partners upon your explicit request.
              </p>
              <p>
                Submission of an enquiry does not constitute a loan approval. Interest rates, processing fees, and sanction amounts are decided exclusively by the partner bank or NBFC.
              </p>
              <p>
                You may revoke consent or request data deletion anytime from Profile &gt; Privacy & Consent.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
