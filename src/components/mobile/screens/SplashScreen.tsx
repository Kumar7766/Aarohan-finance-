import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { AarohanLogo } from '../../brand/AarohanLogo';
import { ArrowRight, ShieldCheck } from 'lucide-react';

interface SplashScreenProps {
  onContinue: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onContinue }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onContinue();
    }, 2400);
    return () => clearTimeout(timer);
  }, [onContinue]);

  return (
    <div className="h-full min-h-[780px] flex flex-col justify-between bg-[#0B2454] text-white px-7 py-12 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#145CE5]/25 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-[#3278F6]/20 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between text-xs text-blue-200/80">
        <span>Trionex India</span>
        <span>LSP & Loan Advisory</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center my-auto"
      >
        <div className="p-4 rounded-2xl bg-white/10 border border-white/15 mb-6">
          <AarohanLogo variant="light" size="lg" />
        </div>
        <p className="text-base font-medium text-blue-100 tracking-tight">
          Your Trusted Financial Partner.
        </p>
        <p className="text-xs text-blue-200/75 max-w-[260px] mt-3 leading-relaxed">
          Transparent multi-lender loan assistance across India with regulated banking partners.
        </p>

        <div className="w-44 h-1.5 bg-white/15 rounded-full overflow-hidden mt-8">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 2.1, ease: 'easeInOut' }}
            className="h-full w-full bg-[#3278F6] rounded-full"
          />
        </div>
      </motion.div>

      <div className="space-y-4">
        <button
          onClick={onContinue}
          className="w-full min-h-[48px] rounded-xl bg-[#145CE5] hover:bg-[#3278F6] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <div className="flex items-center justify-center gap-2 text-[11px] text-blue-200/80">
          <ShieldCheck className="w-3.5 h-3.5 text-[#3278F6]" />
          <span>Loan consultancy platform · Sanction subject to lender</span>
        </div>
      </div>
    </div>
  );
};
