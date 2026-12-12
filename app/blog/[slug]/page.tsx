import { notFound } from "next/navigation";
import { Metadata } from "next";
import { BLOG_POSTS } from "@/lib/blogData"; 
import Navbar from "@/components/Navbar";
import Link from "next/link";

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

// ---------------------------------------------------------
// 1. AUTOMATIC SEO GENERATOR (Metadata)
// ---------------------------------------------------------
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; 
  const post = BLOG_POSTS.find((p: any) => p.slug === slug);
  
  if (!post) return { title: "Article Not Found" };

  const siteUrl = "https://www.hireskys.com";
  const ogImage = post.image.startsWith("/") ? `${siteUrl}${post.image}` : post.image;
  const postUrl = `${siteUrl}/blog/${slug}`; 

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: postUrl,
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630 }],
      authors: [post.author],
    },
  };
}


// ---------------------------------------------------------
// Related articles: category + topic-keyword scoring.
// Same category earns a base score; shared distinctive words
// (slug/title/excerpt/TOC, generic words removed) earn an
// IDF-weighted score so rare shared topics count most.
// ---------------------------------------------------------
const RELATED_STOPWORDS = new Set(
  "remote jobs job 2026 guide ultimate how to the a an and or of for in with your you we our is are top best live openings roles what why this that from can get".split(" ")
);

function topicWords(post: any): Set<string> {
  const text = `${post.slug} ${post.title} ${post.excerpt} ${(post.toc || [])
    .map((t: any) => t.title)
    .join(" ")}`;
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !RELATED_STOPWORDS.has(w))
  );
}

function getRelatedPosts(post: any, count = 3) {
  const allWords = BLOG_POSTS.map(topicWords);
  const df = new Map<string, number>();
  allWords.forEach((set) => set.forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const own = topicWords(post);
  return BLOG_POSTS.map((p: any, i: number) => ({ p, words: allWords[i] }))
    .filter(({ p }) => p.slug !== post.slug)
    .map(({ p, words }) => {
      let score = p.category === post.category ? 3 : 0;
      words.forEach((w) => {
        if (own.has(w)) score += Math.log(BLOG_POSTS.length / (df.get(w) || 1));
      });
      return { post: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ post: p }) => p);
}

// ---------------------------------------------------------
// 2. PAGE COMPONENT (Design)
// ---------------------------------------------------------
export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params; 
  const post = BLOG_POSTS.find((p: any) => p.slug === slug);

  if (!post) {
    notFound();
  }

  // 🚀 VIP FIX: Enhanced JSON-LD for "Original Research" SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article", // "BlogPosting" se "Article" zyada strong authority signal deta hai
    "headline": post.title,
    "description": post.excerpt,
    "image": [`https://www.hireskys.com${post.image}`],
    "author": { "@type": "Person", "name": post.author, "jobTitle": post.role },
    "publisher": {
      "@type": "Organization",
      "name": "HireSkys",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.hireskys.com/HireSkys-100x100.png" // 👈 Yahan apne logo ka original path zaroor daalna
      }
    },
    "datePublished": "2026-09-20T08:00:00+00:00", // Yeh dynamically bhi manage ho sakta hai, abhi current article ka timestamp hai
    "dateModified": "2026-09-20T08:00:00+00:00"
  };

  const hasTOC = post.toc && post.toc.length > 0;
  const relatedPosts = getRelatedPosts(post);
  // 👈 Check for "Original Research" category to show the data badge
  const isDataArticle = post.category === "Original Research"; 

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="min-h-screen bg-white">
        <Navbar />

        <main className="hs-wrap py-6">
          <p className="mb-4">
            <Link href="/blog" className="hs-link text-sm font-bold">
              &larr; Back to Blog
            </Link>
          </p>

          <p className="hs-meta text-sm mb-2">{post.category}</p>
          <h1 className="hs-h1 mb-2">{post.title}</h1>
          <p className="hs-meta text-sm mb-6">
            {post.author} &middot; {post.role} &middot; {post.date}
          </p>
          <hr className="hs-rule mb-6" />

          {hasTOC && (
            <div className="mb-8">
              <h2 className="font-bold mb-2">Quick Navigation</h2>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                {post.toc?.map((item: any) => (
                  <li key={item.id}>
                    <Link href={`#${item.id}`} className="hs-link text-sm">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <hr className="hs-rule mt-6" />
            </div>
          )}

          <article>
            {isDataArticle && (
              <p className="font-bold mb-4">Data Snapshot: September 20, 2026</p>
            )}
            <div
              className="job-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>

          {relatedPosts.length > 0 && (
            <div className="mt-10">
              <hr className="hs-rule mb-6" />
              <h2 className="font-bold mb-2">Related guides</h2>
              <ul className="list-disc pl-6 space-y-1">
                {relatedPosts.map((related: any) => (
                  <li key={related.slug}>
                    <Link href={`/blog/${related.slug}`} className="hs-link text-sm">
                      {related.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
