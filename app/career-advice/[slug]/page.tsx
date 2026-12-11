"use client";
import React from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articles } from '../articles'; // Import data

export default function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  // Unwrap params safely
  const { slug } = React.use(params);
  const article = articles[slug];
  
  // State for Copy/Share Feedback
  const [copied, setCopied] = React.useState(false);

  if (!article) {
    return notFound();
  }

  // --- SHARE HANDLER ---
  const handleShare = async () => {
    if (navigator.share) {
        try {
            await navigator.share({
                title: article.title,
                text: `Check out this career guide: ${article.title}`,
                url: window.location.href,
            });
        } catch (error) {
            console.log("Error sharing", error);
        }
    } else {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy", err);
        }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="hs-wrap py-6">
        <p className="mb-4">
          <Link href="/career-advice" className="hs-link text-sm font-bold">
            &larr; Back to Guides
          </Link>
        </p>

        <article>
          <p className="hs-meta text-sm mb-2">{article.category}</p>
          <h1 className="hs-h1 mb-2">{article.title}</h1>
          <p className="hs-meta text-sm mb-4">
            {article.date} &middot; {article.readTime}
          </p>
          <p className="mb-6">
            <button onClick={handleShare} className="hs-btn-green">
              {copied ? 'Copied!' : 'Share'}
            </button>
          </p>
          <hr className="hs-rule mb-6" />

          <div className="job-content">
            {article.content}
          </div>

          <hr className="hs-rule my-8" />
          <p className="font-bold">HireSkys Editorial Team</p>
          <p className="hs-meta text-sm">Curated by elite recruiters &amp; developers.</p>
        </article>
      </main>
    </div>
  );
}
