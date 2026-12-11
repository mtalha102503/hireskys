"use client";
import Navbar from '@/components/Navbar';
import { FileSignature, Users, Ban, Scale, AlertTriangle, Gavel, CheckCircle, CreditCard, ShieldCheck } from 'lucide-react';

export default function TermsOfService() {
  const lastUpdated = "May 17, 2026";

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      
      {/* Navbar included */}
      <Navbar />

      <main className="py-6 md:py-12 hs-wrap">
        
        {/* HEADER */}
        <div className="text-center mb-10 md:mb-16 space-y-3">
          <div className="inline-flex items-center justify-center p-3 md:p-4 bg-[#eef4fb] rounded-full mb-2">
            <FileSignature className="w-8 h-8 md:w-10 md:h-10 text-[#0000cc]" />
          </div>
          <h1 className="hs-h1">
            Terms of Service
          </h1>
          <p className="text-base md:text-lg text-[#555555]">
            Rules of the Radar. Please read carefully.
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
              Welcome to <strong>HireSkys</strong>. By accessing our website, you agree to be bound by these Terms of Service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws.
            </p>
          </section>

          {/* 1. USE OF SERVICE */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc] shrink-0">
                <Users size={20} className="md:w-6 md:h-6" />
              </div>
              1. Use of Service
            </h2>
            <div className="pl-0 md:pl-14 space-y-4 text-[#555555] text-sm md:text-base">
              <p>HireSkys operates as a job aggregation and posting service. We:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong>Curate Listings:</strong> We find and verify remote job opportunities from various public sources.</li>
                <li><strong>Employer Job Postings:</strong> We allow registered employers to purchase credits to post job openings directly on our platform.</li>
                <li><strong>Are Not an Employer:</strong> We are not involved in the hiring process and cannot guarantee employment or candidate quality.</li>
              </ul>
            </div>
          </section>

          {/* 2. PAYMENTS & SUBSCRIPTIONS (NEW SECTION) */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#008000] shrink-0">
                <CreditCard size={20} className="md:w-6 md:h-6" />
              </div>
              2. Payments, Credits & Merchant of Record
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base space-y-3">
              <p>
                <strong>Merchant of Record:</strong> Our order process is conducted by our online reseller FastSpring. FastSpring is the Merchant of Record for all our orders. FastSpring handles all payment processing, secure transactions, and local tax collection. Your credit card details are securely processed by FastSpring and are never stored on HireSkys servers.
              </p>
              <p>
                <strong>Job Credits:</strong> Employers can purchase job posting credits (e.g., Startup, Scale, Urgent, or Bulk Packs). These credits are applied to your account upon successful payment verification.
              </p>
              <p>
                <strong>Refunds & Cancellations:</strong> All purchases of digital job credits are final. We do not offer refunds for credits that have been used to post a job. For unused credits purchased by mistake, you may request a refund within 7 days by contacting our support team. Subscriptions can be canceled at any time from your dashboard.
              </p>
            </div>
          </section>

          {/* 3. PROHIBITED ACTIVITIES */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-red-600 shrink-0">
                <Ban size={20} className="md:w-6 md:h-6" />
              </div>
              3. Prohibited Activities
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base">
              <p>You agree not to engage in any of the following prohibited activities:</p>
              <ul className="list-disc pl-5 mt-2 space-y-2">
                <li>Posting fake, scam, or misleading job advertisements. (Violation will result in immediate account termination and forfeiture of purchased credits without refund).</li>
                <li>Using any automated system (robots, spiders, scrapers) to access the Service.</li>
                <li>Attempting to interfere with the servers or networks connected to HireSkys.</li>
                <li>Collecting or harvesting any personally identifiable information from the Service.</li>
              </ul>
            </div>
          </section>

          {/* 4. DISCLAIMER */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#333333] shrink-0">
                <AlertTriangle size={20} className="md:w-6 md:h-6" />
              </div>
              4. Disclaimer of Warranties
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base space-y-3">
              <p>
                The materials on HireSkys' website are provided on an 'as is' basis. HireSkys makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property.
              </p>
            </div>
          </section>

          {/* 5. LIMITATION OF LIABILITY */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-black">
              <div className="p-2 bg-[#eef4fb] rounded-lg text-[#0000cc] shrink-0">
                <Scale size={20} className="md:w-6 md:h-6" />
              </div>
              5. Limitation of Liability
            </h2>
            <div className="pl-0 md:pl-14 text-[#555555] text-sm md:text-base">
              <p>
                In no event shall HireSkys or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on HireSkys' website, even if HireSkys or a HireSkys authorized representative has been notified orally or in writing of the possibility of such damage.
              </p>
            </div>
          </section>

          {/* ACCEPTANCE FOOTER */}
          <section className="pt-8 border-t border-[#dddddd] text-center flex flex-col items-center gap-4">
             <div className="inline-flex items-center gap-2 text-[#555555] text-sm">
              <ShieldCheck size={16} /> Secure checkout provided by FastSpring
            </div>
            <div className="inline-flex items-center gap-2 text-[#008000] font-bold bg-[#eef4fb] px-4 py-2 rounded-full text-sm md:text-base">
              <CheckCircle size={18} />
              <span>By using HireSkys, you agree to these terms.</span>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
