import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Blog - HireSkys Insider',
  description: 'Expert advice on remote work, freelancing trends, and AI tools.',
};

// 👇 JAB BHI NAYA ARTICLE LIKHO, BAS IS LIST MEIN ADD KAR DENA
const BLOG_POSTS = [
  {
    slug: 'introducing-hyrizon-ai',
    title: 'Why We Built Hyrizon AI: The End of Fake Jobs',
    excerpt: 'Finding a remote job shouldn\'t feel like Russian Roulette. See how we use AI to detect fake clients and match you with elite opportunities.',
    date: 'Feb 15, 2026',
    author: 'Muhammad Talha',
    category: 'Launch',
    image: '/blog-og-image.png' 
  },
  {
    slug: 'telegram-whatsapp-remote-job-alerts', 
    title: 'The Ultimate Edge: Instant Telegram & VIP WhatsApp Alerts 🚀',
    excerpt: 'Beat the competition with lightning-fast Telegram alerts, or upgrade to our VIP WhatsApp service for custom cover letters and interview strategies.',
    date: 'Mar 24, 2026',
    author: 'Muhammad Talha',
    category: 'Product Update',
    image: '/blog-telegram-update.jpg' 
  },
  {
    slug: 'why-remote-job-boards-are-broken',
    title: 'Quality > Quantity: Why 99% of Remote Job Boards are Failing You',
    excerpt: 'Most platforms boast about having 10,000+ jobs. We boast about having zero "Ghost Jobs". Here is how we fixed the broken remote hiring industry.',
    date: 'Mar 30, 2026',
    author: 'Muhammad Talha',
    category: 'Behind The Scenes',
    image: '/blog-quality-update.png' 
  },
  {
    slug: '7-untapped-remote-niches-seo-marketers-2026',
    title: '7 Untapped Remote Niches for Programmatic SEOs and Marketers in 2026',
    excerpt: 'The general SEO market is saturated, but these highly specific, remote marketing niches are desperately looking for talent. Here is where the big budgets are hiding.',
    date: 'Apr 16, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-untapped-seo.png'
  },
  {
    slug: 'top-premium-global-remote-jobs-weekly-roundup',
    title: 'Top Global Remote Jobs of the Week: AI, Web3, and Tech',
    excerpt: 'Companies are hiring everywhere right now. Here is a look at some of the best 100% remote jobs we found on HireSkys this week.',
    date: 'May 5, 2026',
    author: 'Muhammad Talha',
    category: 'Weekly Roundups',
    image: '/blog-weekly-roundup.jpg'
  },
  {
    slug: 'ultimate-guide-remote-job-safety-2026',
    title: 'The Dark Side of Remote Work: 3 Safety Rules Every Freelancer Must Know',
    excerpt: 'Scammers are getting smarter. Here is exactly how to spot fake jobs, protect your bank account, and verify clients before writing a single line of code.',
    date: 'May 30, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-safety-guide.jpg'
  },
    {
    slug: 'how-hireskys-ats-works',
    title: 'The Ultimate Guide to HireSkys ATS: Quality, Safety & Rules',
    excerpt: 'Learn how our Applicant Tracking System works, why we manually approve jobs, and how our strict anti-spam rules protect both employers and candidates.',
    date: 'June 10, 2026',
    author: 'Muhammad Talha',
    category: 'Guides & Tutorials',
    image: '/hireskys-ats-guide.webp'
  },
  {
    slug: 'zero-budget-hiring-guide',
    title: 'Zero Budget Hiring: Manage & Promote Your Remote Jobs for Free',
    excerpt: 'Discover how you can use the HireSkys ATS to manage candidates for free, and our ultimate hack to promote your open roles without spending a single penny.',
    date: 'June 10, 2026',
    author: 'Muhammad Talha',
    category: 'Growth Hacks & Hiring',
    image: '/blog-zero-budget.jpg'
  },
  {
  slug: 'top-6-true-borderless-remote-jobs-june-2026',
  title: 'Top 6 True Borderless Remote Jobs of third week of June',
  excerpt: 'Finding a remote job is easy but finding a true borderless remote job without any country restriction is really a very hard game.',
  date: 'Jun 21, 2026',
  author: 'Muhammad Talha',
  category: 'Growth Hacks & Hiring',
  image: '/blog-borderless-jobs.webp',
  },
  {
  slug: 'verified-safe-borderless-remote-jobs-july-2026',
  title: 'Tired of Fake Listings? Here Are Safe, True Borderless Jobs for July',
  excerpt: 'Job hunting is exhausting when you keep hitting fake listings and hidden location limits. Here is our manually verified list of safe, global remote jobs for this week.',
  date: 'Jul 5, 2026',
  author: 'Muhammad Talha',
  category: 'Weekly Roundups',
  image: '/june-four-week-jobs.webp',
  },
  {
  slug: 'transparent-job-posting-refund-policy',
  title: 'Total Transparency: How Job Posting, Premium Boosts, and Refunds Work on HireSkys',
  excerpt: 'We believe in 100% transparency. Here is exactly what happens when you submit a job, how our premium add-ons work, and our iron-clad refund policy.',
  date: 'Aug 14, 2026',
  author: 'Muhammad Talha',
  category: 'Trust & Safety',
  image: '/blog-transparency.webp',
  },
  {
  slug: 'how-to-use-hireskys-mcp-claude-chatgpt',
  title: 'The Ultimate Guide: How to Search HireSkys Directly Inside Claude using MCP',
  excerpt: 'Stop switching tabs. Learn how to connect our Model Context Protocol (MCP) server to your AI assistant to find remote jobs in real-time.',
  date: 'Aug 23, 2026',
  author: 'Muhammad Talha',
  category: 'Product Updates',
  image: '/blog-mcp-guide.webp',
  },
  {
  slug: 'remote-work-experience-gap-2026',
  title: 'The Remote Work Experience Gap: Are Companies Still Hiring Freshers in 2026?',
  excerpt: 'We analyzed 14,635 active remote jobs straight from the HireSkys database. The data reveals a shocking truth about the "Experience Gap" and the exact skills you need to bypass it.',
  date: 'Sep 20, 2026',
  author: 'Muhammad Talha',
  category: 'Original Research',
  image: '/blog-experience-gap.webp',
  },
  {
  slug: 'introducing-visatalentusa-h1b-sponsor-database',
  title: 'Introducing VisaTalentUSA: The H-1B Sponsor Database We Always Wished Existed',
  excerpt: 'We just launched VisaTalentUSA — a free database of the top 1,000 H-1B sponsors with real salary data, lottery odds calculator, and expert guides. Here is why we built it and how it helps you.',
  date: 'Oct 11, 2026',
  author: 'Muhammad Talha',
  category: 'Launch Announcement',
  image: '/blog/visatalentusa-launch.svg',
  },
  {
  slug: 'remote-jobs-no-experience-beginners-guide-2026',
  title: 'Remote Jobs With No Experience: The Complete Beginner\'s Guide (2026)',
  excerpt: 'Yes, you CAN get a remote job with zero experience. Here are the 12 best beginner-friendly remote roles, real entry-level listings hiring right now, and a step-by-step plan to land your first one.',
  date: 'Oct 16, 2026',
  author: 'Muhammad Talha',
  category: 'Career Advice',
  image: '/blog-remote-jobs-no-experience.jpg',
  },
  {
  slug: 'sap-abap-jobs-in-saudi-arabia',
  title: 'SAP ABAP Jobs in Saudi Arabia: Live Openings, Salary & How to Apply (2026)',
  excerpt: 'Real SAP ABAP jobs open to Saudi Arabia right now — including remote roles hiring today — plus verified SAR salary ranges, the exact skills and certification employers ask for, and how hiring works under Nitaqat.',
  date: 'Oct 22, 2026',
  author: 'Muhammad Talha',
  category: 'Career Advice',
  image: '/blog-sap-abap-saudi-arabia.svg',
  },
  {
    slug: 'forward-deployed-engineer-jobs',
    title: 'Forward Deployed Engineer (FDE) Jobs: What the Role Is, Salary & Live Openings (2026)',
    excerpt: 'Forward deployed engineer is the breakout job title of the AI era. What FDEs actually do, what they earn (from 47 live US listings), the skills employers screen for, and the FDE jobs hiring right now.',
    date: 'Oct 22, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-forward-deployed-engineer.svg',
  },
  {
    slug: 'india-tech-hiring-2026-data-engineering-remote-reality',
    title: 'India Tech Hiring 2026: 12 Senior Roles for Every 1 Entry Job, Data Engineering Doubles — What It Means for Remote Seekers',
    excerpt: 'A new report on 18,752 India tech postings shows a senior-heavy market, a data-engineering surge, and remote work at just 0.8%. Here is what remote job seekers should actually do about it, with live remote data-engineer roles on HireSkys.',
    date: 'Oct 28, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-india-tech-hiring-2026.svg',
  },
  {
    slug: 'remote-sales-marketing-jobs',
    title: 'Remote Sales & Marketing Jobs: Live Openings, Top Roles & Skills (2026)',
    excerpt: 'Remote sales jobs lead HireSkys\' biggest category — 3,313 live Marketing & Sales openings. Here is what the live data actually shows: the roles hiring now, the skills employers ask for, and the honest truth about experience and pay.',
    date: 'Oct 31, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-remote-sales-marketing-jobs.svg',
  },
  {
    slug: 'remote-customer-support-jobs',
    title: 'Remote Customer Support Jobs: Live Openings, Top Roles & Skills (2026)',
    excerpt: 'Remote customer support jobs are one of the most open doors into remote work — 1,226 live Customer Service openings on HireSkys. Here is what the live data actually shows: the roles hiring now, the tools employers ask for, and the honest truth about experience and pay.',
    date: 'Oct 31, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-remote-customer-support-jobs.svg',
  },
  {
  slug: 'introducing-fedtalentusa-federal-contractor-database',
  title: 'Introducing FedTalentUSA: The Federal Contractor Database We Always Wished Existed',
  excerpt: 'We just launched FedTalentUSA — a free database of the top 1,000 federal contractors with real FY2025 award data, a contractor finder, and a company NAICS lookup. Here is why we built it and how it helps you.',
  date: 'Nov 3, 2026',
  author: 'Muhammad Talha',
  category: 'Launch Announcement',
  image: '/blog/fedtalentusa-launch.svg',
  },
  {
    slug: 'remote-administrative-assistant-jobs',
    title: 'Remote Administrative Assistant Jobs: Data Report 2026',
    excerpt: '1,645 live Admin & Support listings analyzed: the roles, the skills employers actually ask for, pay bands by layer, and how to land a remote administrative assistant job in 2026.',
    date: 'Nov 3, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-remote-administrative-assistant-jobs.svg',
  },
  {
    slug: 'part-time-remote-jobs',
    title: 'Part Time Remote Jobs: Pay, Benefits & Live Roles (2026)',
    excerpt: '293 live part-time listings on HireSkys, BLS pay data for the roles that hire part-time remotely, the 30-hour benefits rule explained, and how to land a part-time remote job without falling for a scam.',
    date: 'Dec 12, 2026',
    author: 'Muhammad Talha',
    category: 'Career Advice',
    image: '/blog-part-time-remote-jobs.svg',
  },
];

export default function BlogIndex() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="hs-wrap py-6">
        <h1 className="hs-h1 mb-2">HireSkys Insider</h1>
        <p className="mb-6">
          Updates, career hacks, and behind-the-scenes stories from the team building the future of remote work.
        </p>
        <hr className="hs-rule mb-6" />

        {BLOG_POSTS.map((post) => (
          <div key={post.slug} className="mb-7">
            <h2 className="mb-1">
              <Link href={`/blog/${post.slug}`} className="hs-job-title">
                {post.title}
              </Link>
            </h2>
            <p className="hs-meta text-sm mb-1">
              {post.date} &middot; {post.author} &middot; {post.category}
            </p>
            <p className="mb-1">{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`} className="hs-link text-sm font-bold">
              Read Article
            </Link>
          </div>
        ))}

        <hr className="hs-rule my-8" />

        <h2 className="text-xl font-bold mb-2">Stay ahead of the curve</h2>
        <p className="mb-4">
          Join thousands of freelancers getting weekly tips on landing high-paying clients and using AI to work smarter.
        </p>
        <Link href="/login" className="hs-btn-green">
          Join HireSkys Free
        </Link>
      </main>
    </div>
  );
}
