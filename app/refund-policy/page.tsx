"use client";
import Navbar from '@/components/Navbar';
import { 
  RefreshCcw, 
  XOctagon, 
  CreditCard, 
  ShieldCheck, 
  Layers, 
  Mail, 
  CheckCircle 
} from 'lucide-react';

export default function RefundPolicy() {
  const lastUpdated = "June 17, 2026";

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      
      {/* Navbar included */}
      <Navbar />

      <main className="py-6 md:py-12 hs-wrap">
        
        {/* HEADER */}
        <div className="text-center mb-10 md:mb-16 space-y-3">
          <div className="inline-flex items-center justify-center p-3 md:p-4 bg-[#eef4fb] rounded-full mb-2">
            <RefreshCcw className="w-8 h-8 md:w-10 md:h-10 text-[#333333]" />
          </div>
          <h1 className="hs-h1">
            Refund & Cancellation
          </h1>
          <p className="text-base md:text-lg text-[#555555]">
            Clear rules for purchases, credits, and refunds.
          </p>
          <div className="text-xs md:text-sm font-mono text-[#777777] bg-white py-1 px-3 rounded-md inline-block border border-[#dddddd]">
            Last Updated: {lastUpdated}
          </div>
        </div>

        {/* CONTENT BOX */}
        <div className="bg-white p-5 md:p-12 rounded border border-[#dddddd] space-y-8 md:space-y-12">
          
          {/* INTRO */}
          <section>
            <p className="text-[#555555] leading-relaxed text-base md:text-lg">
              At <strong>HireSkys</strong>, we want to ensure a transparent billing experience for all employers. Please read our policy regarding digital credits, subscriptions, and refunds carefully before making a purchase.
            </p>
          </section>

          {/* 1. CANCELLATIONS */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333] shrink-0">
                <XOctagon size={20} className="md:w-6 md:h-6" />
              </div>
              1. Subscription Cancellations
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base space-y-3">
              <p>
                You can cancel your HireSkys subscription at any time directly from your employer dashboard. Once canceled, your subscription will not renew automatically at the end of your billing cycle. 
              </p>
              <p>
                However, you will continue to have access to your plan's features and any remaining job credits until the end of your current paid billing cycle.
              </p>
            </div>
          </section>

          {/* 2. REFUND POLICY */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333] shrink-0">
                <CreditCard size={20} className="md:w-6 md:h-6" />
              </div>
              2. Refund Policy for Digital Credits
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base space-y-4">
              <p>Since HireSkys provides immediate access to digital services (job posting credits and resume access), all purchases are generally considered final.</p>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong>Used Credits:</strong> We strictly do not offer refunds for job credits that have already been utilized to post a job on our platform.</li>
                <li><strong>Unused Credits (Accidental Purchase):</strong> If you made a purchase by mistake and have <strong>not used</strong> any credits or premium platform features, you may request a refund within <strong>7 days</strong> of the original transaction by contacting our support team.</li>
              </ul>
            </div>
          </section>

          {/* 3. MERCHANT OF RECORD */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#008000] shrink-0">
                <ShieldCheck size={20} className="md:w-6 md:h-6" />
              </div>
              3. Payment Processing & Merchant of Record
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base space-y-3">
              <p>
                Our order process is conducted by our online reseller <strong>Gumroad</strong>. Gumroad is the designated Merchant of Record for all our orders. 
              </p>
              <p>
                Gumroad handles all payment processing, secure transactions, global compliance, and local tax collection. All refund requests are ultimately processed through Gumroad's secure gateway in accordance with this policy.
              </p>
            </div>
          </section>

          {/* 4. BULK PACKS */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc] shrink-0">
                <Layers size={20} className="md:w-6 md:h-6" />
              </div>
              4. Bulk Packs and Scale Passes
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base">
              <p>
                Credits purchased via Bulk Packs or Scale Passes do not expire and remain in your account indefinitely. However, these bulk purchases are completely non-refundable once any partial credit from the pack has been utilized.
              </p>
            </div>
          </section>

          {/* 5. CONTACT US */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc] shrink-0">
                <Mail size={20} className="md:w-6 md:h-6" />
              </div>
              5. Contact Us
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base">
              <p>
                If you have any questions regarding your billing, cancellation, or wish to request a refund under the eligible conditions, please contact our billing support team at <strong>contact@hireskys.com</strong>.
              </p>
            </div>
          </section>

          {/* ACCEPTANCE FOOTER */}
          <section className="pt-8 border-t border-[#dddddd] text-center flex flex-col items-center gap-4">
            <div className="inline-flex items-center gap-2 text-[#555555] text-sm font-medium">
              <ShieldCheck size={16} className="text-[#008000]" /> Secure billing provided by Gumroad
            </div>
            <div className="inline-flex items-center gap-2 text-[#008000] font-bold bg-[#eef4fb] px-4 py-2 rounded-full text-sm md:text-base">
              <CheckCircle size={18} />
              <span>We believe in fair and transparent billing.</span>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
