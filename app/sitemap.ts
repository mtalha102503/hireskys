import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import { createSlug } from '@/lib/utils'; 
import { CATEGORIES } from '@/lib/categories'; 
import { BLOG_POSTS } from '@/lib/blogData';
import { typesenseSearchClient } from '@/lib/typesenseClient';

// 🛠️ CONFIGURATION — sirf tools_directory (abhi tak migrate nahi hui) ke liye Supabase rakha hai
const SUPABASE_URL = "https://pxtifojzsouujkfxpohq.supabase.co";
const SUPABASE_KEY = "sb_publishable_8Pwl1r9B_H8rlTUODhMbdw_9uYLkhMJ"; 
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const BASE_URL = 'https://www.hireskys.com'; 
export const revalidate = 86400;

// 🔥 SAFE DATE HELPER
function getSafeDate(dateString: any): Date {
  if (!dateString) return new Date();
  const parsedDate = new Date(dateString);
  if (isNaN(parsedDate.getTime())) return new Date();
  return parsedDate;
}

// 🚀 Typesense pagination helper — max per_page 250 hoti hai, isliye loop lagana padta hai
// taake saari matching documents mil sakein (Supabase ke .limit(5000) jaisa result)
// CPU NOTE: include_fields sirf zaroori fields mangwata hai (description jaisi bari
// fields ke baghair) taake 15,000 docs ka JSON parse + XML serialize sasta pare.
// allDocs.push use hota hai (spread [...allDocs, ...hits] O(n²) copy tha).
async function fetchAllTypesenseDocs(
  collection: string,
  searchParams: { q: string; query_by: string; filter_by?: string; sort_by?: string; include_fields?: string },
  maxDocs: number = 5000
) {
  let allDocs: any[] = [];
  let page = 1;
  const perPage = 250;

  while (allDocs.length < maxDocs) {
    try {
      const results: any = await typesenseSearchClient.collections(collection).documents().search({
        ...searchParams,
        per_page: perPage,
        page,
      });

      const hits = results.hits?.map((h: any) => h.document) || [];
      if (hits.length === 0) break;

      allDocs.push(...hits);

      if (hits.length < perPage) break; // Last page mil gaya
      page++;
    } catch (err) {
      console.error(`Sitemap Typesense fetch error (${collection}):`, err);
      break;
    }
  }

  return allDocs.slice(0, maxDocs);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  
  // ==========================================
  // 1️⃣ STATIC PAGES
  // ==========================================
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/jobs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/login`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/how-it-works`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/post-job`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/share-story`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/success-stories`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/career-advice`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/salary-guide`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/skill-demand-checker`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/support`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/faq`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/privacy`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/terms`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/cookie-policy`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/hyrizon`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
  ];

  // ==========================================
  // 2️⃣ CAREER ADVICE ARTICLES
  // ==========================================
  const articleSlugs = [
    "resume-role", "zoom-interview", "salary-negotiation", 
    "ghost-jobs", "portfolio-guide", "tools-trade"
  ];

  const articleRoutes: MetadataRoute.Sitemap = articleSlugs.map((slug) => ({
    url: `${BASE_URL}/career-advice/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  // ==========================================
  // 3️⃣ CATEGORIES & SUBCATEGORIES
  // ==========================================
  let categoryRoutes: MetadataRoute.Sitemap = [];

  Object.entries(CATEGORIES).forEach(([mainCat, data]) => {
    const mainSlug = mainCat.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    categoryRoutes.push({
      url: `${BASE_URL}/category/${mainSlug}`,
      lastModified: new Date(),
      changeFrequency: 'daily', 
      priority: 0.9, 
    });

    const subCategories = (data as any).sub || [];

    subCategories.forEach((sub: string) => {
      const subSlug = sub.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      categoryRoutes.push({
        url: `${BASE_URL}/category/${mainSlug}/${subSlug}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.8,
      });
    });
  });

  // ==========================================
  // 4️⃣ DYNAMIC JOBS — ab Typesense se
  // ==========================================
  const jobs = await fetchAllTypesenseDocs(
    'jobs',
    {
      q: '*',
      query_by: 'title',
      filter_by: 'approved:=true && active:=true',
      sort_by: 'date_posted_ts:desc',
      include_fields: 'id,title,date_posted',
    },
    5000
  );

  const jobRoutes: MetadataRoute.Sitemap = jobs.map((job) => ({
    url: `${BASE_URL}/jobs/${createSlug(job.title, Number(job.id))}`, 
    lastModified: getSafeDate(job.date_posted), 
    changeFrequency: 'weekly', 
    priority: 0.8,
  }));

  // ==========================================
  // 5️⃣ DYNAMIC COMPANIES — ab Typesense se
  // ==========================================
  const companies = await fetchAllTypesenseDocs(
    'companies',
    {
      q: '*',
      query_by: 'name',
      include_fields: 'id,slug,created_at',
    },
    5000
  );

  const companyRoutes: MetadataRoute.Sitemap = companies.map((company) => ({
    url: `${BASE_URL}/companies/${company.slug}`, 
    lastModified: getSafeDate(company.created_at), 
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // ==========================================
  // 6️⃣ DYNAMIC BLOG POSTS
  // ==========================================
  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: getSafeDate(post.date), 
    changeFrequency: 'monthly', 
    priority: 0.8, 
  }));

  // ==========================================
  // 7️⃣ TOOLS DIRECTORY (abhi tak Supabase pe hi — migrate nahi hui)
  // ==========================================
  const { data: toolsForSitemap } = await supabase
    .from('tools_directory')
    .select('slug, category, created_at')
    .eq('is_active', true);

  let toolsRoutes: MetadataRoute.Sitemap = [];

  if (toolsForSitemap) {
    toolsRoutes.push({
      url: `${BASE_URL}/tools`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    });

    const uniqueToolCategories = Array.from(
      new Set(toolsForSitemap.map((t) => t.category))
    );

    uniqueToolCategories.forEach((cat) => {
      toolsRoutes.push({
        url: `${BASE_URL}/tools?category=${encodeURIComponent(cat)}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    });

    toolsForSitemap.forEach((tool) => {
      toolsRoutes.push({
        url: `${BASE_URL}/tools/${tool.slug}`,
        lastModified: getSafeDate(tool.created_at),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    });
  }

  // ==========================================
  // 8️⃣ PROGRAMMATIC SEO PAGES — ab Typesense se
  // ==========================================
  const seoPages = await fetchAllTypesenseDocs(
    'seo_pages',
    {
      q: '*',
      query_by: 'url_path',
      filter_by: 'is_indexed:=true',
      include_fields: 'url_path,last_updated',
    },
    5000
  );

  const pseoRoutes: MetadataRoute.Sitemap = seoPages.map((page) => ({
    url: `${BASE_URL}${page.url_path}`, 
    lastModified: getSafeDate(page.last_updated), 
    changeFrequency: 'daily', 
    priority: 0.9, 
  }));

  // 🔥 MERGE EVERYTHING
  return [
    ...staticRoutes, 
    ...articleRoutes, 
    ...categoryRoutes, 
    ...jobRoutes, 
    ...companyRoutes,
    ...blogRoutes,
    ...pseoRoutes,
    ...toolsRoutes 
  ];
}