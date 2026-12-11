import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { typesenseSearchClient } from '@/lib/typesenseClient';
import { CATEGORIES, findCategoryKeyBySlug } from '@/lib/categories';


// 📝 Lamba single-paragraph intro text ko 2-3 chhote paragraphs mein todta hai, readability ke liye
const splitIntoParagraphs = (text: string): string[] => {
  if (!text) return [];
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunkSize = Math.ceil(sentences.length / 3);
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += chunkSize) {
    paragraphs.push(sentences.slice(i, i + chunkSize).join(' ').trim());
  }
  return paragraphs;
};
type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const categoryKey = findCategoryKeyBySlug(resolvedParams.slug);

  if (!categoryKey) return { title: "Category Not Found" };

  return {
    title: `${categoryKey} Jobs | HireSkys`,
    description: `Find top remote ${categoryKey} jobs.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const resolvedParams = await params;
  const categoryKey = findCategoryKeyBySlug(resolvedParams.slug);

  if (!categoryKey) {
    return notFound();
  }

  const data = CATEGORIES[categoryKey];

  // 🧠 SEO Content — direct Typesense fetch, main-category-level document (id = category slug, no subcategory)
  let introText = '';
  let faqs: { q: string; a: string }[] = [];

  try {
    const contentResults: any = await typesenseSearchClient
      .collections('category_content')
      .documents()
      .search({
        q: '*',
        query_by: 'slug',
        filter_by: `slug:=${resolvedParams.slug}`,
        per_page: 1,
      });

    const contentDoc = contentResults.hits?.[0]?.document;
    if (contentDoc) {
      introText = contentDoc.intro_text || '';
      faqs = contentDoc.faqs ? JSON.parse(contentDoc.faqs) : [];
    }
  } catch (err) {
    console.error("Category content fetch error (Typesense):", err);
  }

  const faqSchema = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  return (
    <div className="bg-white">
      <Navbar />

      {/* FAQ Schema for Google */}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <main className="hs-wrap py-6">
        <p className="mb-4 text-sm">
          <Link href="/" className="hs-link">Back to Home</Link>
        </p>

        <h1 className="hs-h1">Remote {categoryKey} Jobs</h1>
        <p className="mt-2">
          Explore specialized roles in {categoryKey}. We curate the best remote opportunities across {data.sub.length}+ skills.
        </p>

        <div className="hs-toolbar mt-4 mb-6">
          {data.sub.length} skills
        </div>

        {introText && (
          <div className="mb-8 space-y-4">
            {splitIntoParagraphs(introText).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        )}

        <div>
          {data.sub.map((sub, index) => {
            const subSlug = sub.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return (
              <div key={index} className="mb-7">
                <h3>
                  <Link href={`/category/${resolvedParams.slug}/${subSlug}`} className="hs-job-title">
                    {sub}
                  </Link>
                </h3>
                <div className="text-sm">
                  <Link href={`/category/${resolvedParams.slug}/${subSlug}`} className="hs-link">
                    View openings
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {faqs.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((f, i) => (
                <details key={i}>
                  <summary className="font-bold cursor-pointer">{f.q}</summary>
                  <p className="mt-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        )}

        <hr className="hs-rule mt-10 mb-6" />
        <div className="mb-10">
          <h2 className="text-xl font-bold mb-2">Not what you&apos;re looking for?</h2>
          <p className="mb-4">
            Don&apos;t worry! We have thousands of other remote opportunities waiting for you on our main board.
          </p>
          <Link href="/" className="hs-btn-green">
            Explore All Categories
          </Link>
        </div>
      </main>
    </div>
  );
}
