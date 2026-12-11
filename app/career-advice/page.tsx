"use client";
import Navbar from '@/components/Navbar';
import Link from 'next/link';

export default function CareerAdvice() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="hs-wrap py-6">
        <p className="hs-meta text-sm mb-2">The Remote Playbook</p>
        <h1 className="hs-h1 mb-2">
          Don&apos;t Just Apply. Audition for the Role.
        </h1>
        <p className="mb-6">
          The remote market is competitive. Here is the elite strategy to skip the queue, ace the interview, and negotiate like a pro.
        </p>
        <hr className="hs-rule mb-6" />

        <div className="mb-7">
          <p className="hs-meta text-sm mb-1">Featured Guide</p>
          <h2 className="mb-1">
            <Link href="/career-advice/resume-rule" className="hs-job-title">
              The &quot;6-Second&quot; Resume Rule: How to pass the ATS Scanner
            </Link>
          </h2>
          <p className="mb-1">
            Recruiters scan resumes in 6 seconds. If your skills aren&apos;t visible, you&apos;re out. Learn the exact keyword strategy we use to get our candidates past the bots.
          </p>
          <p className="hs-meta text-sm mb-1">ATS Score: 98/100</p>
          <Link href="/career-advice/resume-rule" className="hs-link text-sm font-bold">
            Read Full Guide
          </Link>
        </div>

          <div className="mb-7">
            <h3 className="mb-1">
              <Link href="/career-advice/zoom-interview" className="hs-job-title">Mastering the Zoom Interview</Link>
            </h3>
            <p className="mb-1">Eye contact, lighting, and the &quot;cheat sheet&quot; method. How to look confident even if you&apos;re nervous.</p>
            <Link href="/career-advice/zoom-interview" className="hs-link text-sm font-bold">Read Tips</Link>
          </div>
          <div className="mb-7">
            <h3 className="mb-1">
              <Link href="/career-advice/salary-negotiation" className="hs-job-title">Salary Negotiation Scripts</Link>
            </h3>
            <p className="mb-1">Never say the first number. Use these exact scripts to increase your offer by 10-20% without losing the job.</p>
            <Link href="/career-advice/salary-negotiation" className="hs-link text-sm font-bold">Get Scripts</Link>
          </div>
          <div className="mb-7">
            <h3 className="mb-1">
              <Link href="/career-advice/ghost-jobs" className="hs-job-title">Spotting Ghost Jobs</Link>
            </h3>
            <p className="mb-1">Some jobs are fake. Learn to spot generic emails, Telegram interviews, and requests for &quot;training fees&quot;.</p>
            <Link href="/career-advice/ghost-jobs" className="hs-link text-sm font-bold">Stay Safe</Link>
          </div>
          <div className="mb-7">
            <h3 className="mb-1">
              <Link href="/career-advice/portfolio-guide" className="hs-job-title">The &quot;Proof of Work&quot; Portfolio</Link>
            </h3>
            <p className="mb-1">Don&apos;t just tell them you can code/write. Show them. How to build a portfolio even if you have zero clients.</p>
            <Link href="/career-advice/portfolio-guide" className="hs-link text-sm font-bold">Build Portfolio</Link>
          </div>
          <div className="mb-7">
            <h3 className="mb-1">
              <Link href="/career-advice/tools-trade" className="hs-job-title">Tools of the Trade</Link>
            </h3>
            <p className="mb-1">Slack, Jira, Loom, Notion. If you know these tools before joining, you&apos;re already ahead of 50% of applicants.</p>
            <Link href="/career-advice/tools-trade" className="hs-link text-sm font-bold">See Tools</Link>
          </div>

        <hr className="hs-rule my-8" />

        <h2 className="text-xl font-bold mb-2">Are you &quot;Hire-Ready&quot;?</h2>
        <p className="mb-4">
          Before you send your next application, make sure you can check all these boxes. This simple checklist doubles your response rate.
        </p>
        <ul className="list-disc pl-6 space-y-1 mb-6">
          {[
            "Resume is PDF (not Word)",
            "LinkedIn Profile matches Resume",
            "Portfolio link is working",
            "Cover Letter is customized (not AI copy-paste)",
            "Checked company reviews on Glassdoor"
          ].map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
        <Link href="/" className="hs-btn-green">
          Find Jobs Now
        </Link>
      </main>
    </div>
  );
}
