import type { Metadata } from "next";
import { createSlug } from '@/lib/utils';
import { typesenseSearchClient } from '@/lib/typesenseClient';
import { toAnnualRange } from '@/lib/salary';

export const revalidate = 86400;

// ✅ Fix for Next.js 15/16 (Params as Promise)
type Props = {
  params: Promise<{ slug: string }>;
};

// 🧠 Helper: Typesense se ek job document fetch karna (id se exact match)
async function fetchJobById(jobId: string) {
  try {
    const results: any = await typesenseSearchClient.collections('jobs').documents().search({
      q: '*',
      query_by: 'title',
      filter_by: `id:=${jobId}`,
      per_page: 1,
    });
    return results.hits?.[0]?.document || null;
  } catch (err) {
    console.error("Typesense job fetch error:", err);
    return null;
  }
}

// 🧠 Helper: Typesense se company document fetch karna (slug se exact match)
async function fetchCompanyBySlug(companySlug: string) {
  try {
    const results: any = await typesenseSearchClient.collections('companies').documents().search({
      q: '*',
      query_by: 'name',
      filter_by: `id:=${companySlug}`,
      per_page: 1,
    });
    return results.hits?.[0]?.document || null;
  } catch (err) {
    console.error("Typesense company fetch error:", err);
    return null;
  }
}

// ---------------------------------------------------------
// 1️⃣ METADATA GENERATOR (Browser Tab, Google Snippet, Social Cards)
// ---------------------------------------------------------
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;

  // 👇 SLUG SE ID NIKALNE KA LOGIC
  const slugParts = resolvedParams.slug.split('-');
  const jobId = slugParts[slugParts.length - 1];

  const job = await fetchJobById(jobId);

  if (!job) {
    return {
      title: "Job Not Found | HireSkys",
      description: "This job post is no longer available.",
      robots: { index: false, follow: false }
    };
  }

  // 🔥 SEO UPDATE: Social Media aur Browser Tab ke liye exact company name fetch karna
  const companyIdentifier = job.source || job.company_name || job.company;
  let exactCompanyName = companyIdentifier || "Confidential";

  // Agar galti se DB mein "HireSkys" aa raha ho toh usko hide karne ka filter
  if (exactCompanyName.toLowerCase() === "hireskys") {
      exactCompanyName = "Confidential";
  }

  if (companyIdentifier) {
    const companySlug = companyIdentifier.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    const companyData = await fetchCompanyBySlug(companySlug);

    if (companyData) {
      exactCompanyName = companyData.name;
    }
  }

  const correctSlug = createSlug(job.title, job.id);
  const seoUrl = `https://www.hireskys.com/jobs/${correctSlug}`;

  // 🟢 Expired jobs (active=false) → noindex, taake Google index se nikale.
  // Sirf DB ka active flag — 60-din wali frontend condition yahan apply nahi hoti.
  const isExpired = job.active === false;

  // ✨ FIX: Ab page title aur description mein exact name use hoga
  const pageTitle = `${job.title} ${exactCompanyName !== "Confidential" ? `at ${exactCompanyName}` : ''} | HireSkys`;
  const summary = `Hiring: ${job.title} at ${exactCompanyName}. Category: ${job.category}. ${job.location === 'Remote' ? '🌍 Remote Work' : `📍 ${job.location}`}. Salary: ${job.salary_range || 'Competitive'}. Apply securely via HireSkys.`;
  const jobImage = "https://www.hireskys.com/og-job-card.png";

  return {
    title: { absolute: pageTitle },
    description: summary,
    keywords: [
      job.category,
      "Remote Job",
      "Hiring",
      job.title,
      "HireSkys",
      "Freelance",
      "Full Time",
      job.tags?.join(", ") || "Tech Job"
    ],
    authors: [{ name: "HireSkys Bot" }, { name: exactCompanyName }],
    category: "Employment",

    alternates: {
      canonical: seoUrl,
    },

    openGraph: {
      title: pageTitle,
      description: summary,
      url: seoUrl,
      siteName: 'HireSkys - Elite Job Radar',
      locale: 'en_US',
      type: 'website',
      images: [
        {
          url: jobImage,
          width: 1200,
          height: 630,
          alt: `${job.title} Job Post`,
        },
      ],
    },

    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: summary,
      creator: '@HireSkys',
      images: [jobImage],
    },

    robots: isExpired
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
  };
}

// ---------------------------------------------------------
// 2️⃣ LAYOUT COMPONENT (Injects Schema & Wraps Page)
// ---------------------------------------------------------

// 🌍 GLOBAL COUNTRY MAP (Schema ke liye 2-letter ISO codes zaroori hain)
const COUNTRY_MAP: Record<string, string> = {
    // A
    "AFGHANISTAN": "AF", "AF": "AF",
    "ALBANIA": "AL", "AL": "AL",
    "ALGERIA": "DZ", "DZ": "DZ",
    "ANDORRA": "AD", "AD": "AD",
    "ANGOLA": "AO", "AO": "AO",
    "ANTIGUA AND BARBUDA": "AG", "AG": "AG",
    "ARGENTINA": "AR", "AR": "AR",
    "ARMENIA": "AM", "AM": "AM",
    "AUSTRALIA": "AU", "AU": "AU",
    "AUSTRIA": "AT", "AT": "AT",
    "AZERBAIJAN": "AZ", "AZ": "AZ",
    "BAHAMAS": "BS", "BS": "BS",
    "BAHRAIN": "BH", "BH": "BH",
    "BANGLADESH": "BD", "BD": "BD",
    "BARBADOS": "BB", "BB": "BB",
    "BELARUS": "BY", "BY": "BY",
    "BELGIUM": "BE", "BE": "BE",
    "BELIZE": "BZ", "BZ": "BZ",
    "BENIN": "BJ", "BJ": "BJ",
    "BHUTAN": "BT", "BT": "BT",
    "BOLIVIA": "BO", "BO": "BO",
    "BOSNIA AND HERZEGOVINA": "BA", "BOSNIA": "BA", "BA": "BA",
    "BOTSWANA": "BW", "BW": "BW",
    "BRAZIL": "BR", "BR": "BR",
    "BRUNEI": "BN", "BN": "BN",
    "BULGARIA": "BG", "BG": "BG",
    "BURKINA FASO": "BF", "BF": "BF",
    "BURUNDI": "BI", "BI": "BI",
    "CABO VERDE": "CV", "CAPE VERDE": "CV", "CV": "CV",
    "CAMBODIA": "KH", "KH": "KH",
    "CAMEROON": "CM", "CM": "CM",
    "CANADA": "CA", "CA": "CA",
    "CENTRAL AFRICAN REPUBLIC": "CF", "CAR": "CF", "CF": "CF",
    "CHAD": "TD", "TD": "TD",
    "CHILE": "CL", "CL": "CL",
    "CHINA": "CN", "CN": "CN",
    "COLOMBIA": "CO", "CO": "CO",
    "COMOROS": "KM", "KM": "KM",
    "CONGO": "CG", "CG": "CG",
    "DEMOCRATIC REPUBLIC OF THE CONGO": "CD", "DRC": "CD", "CD": "CD",
    "COSTA RICA": "CR", "CR": "CR",
    "CROATIA": "HR", "HR": "HR",
    "CUBA": "CU", "CU": "CU",
    "CYPRUS": "CY", "CY": "CY",
    "CZECH REPUBLIC": "CZ", "CZECHIA": "CZ", "CZ": "CZ",
    "DENMARK": "DK", "DK": "DK",
    "DJIBOUTI": "DJ", "DJ": "DJ",
    "DOMINICA": "DM", "DM": "DM",
    "DOMINICAN REPUBLIC": "DO", "DO": "DO",
    "ECUADOR": "EC", "EC": "EC",
    "EGYPT": "EG", "EG": "EG",
    "EL SALVADOR": "SV", "SV": "SV",
    "EQUATORIAL GUINEA": "GQ", "GQ": "GQ",
    "ERITREA": "ER", "ER": "ER",
    "ESTONIA": "EE", "EE": "EE",
    "ESWATINI": "SZ", "SWAZILAND": "SZ", "SZ": "SZ",
    "ETHIOPIA": "ET", "ET": "ET",
    "FIJI": "FJ", "FJ": "FJ",
    "FINLAND": "FI", "FI": "FI",
    "FRANCE": "FR", "FR": "FR",
    "GABON": "GA", "GA": "GA",
    "GAMBIA": "GM", "GM": "GM",
    "GEORGIA": "GE", "GE": "GE",
    "GERMANY": "DE", "DEUTSCHLAND": "DE", "DE": "DE",
    "GHANA": "GH", "GH": "GH",
    "GREECE": "GR", "GR": "GR",
    "GRENADA": "GD", "GD": "GD",
    "GUATEMALA": "GT", "GT": "GT",
    "GUINEA": "GN", "GN": "GN",
    "GUINEA-BISSAU": "GW", "GW": "GW",
    "GUYANA": "GY", "GY": "GY",
    "HAITI": "HT", "HT": "HT",
    "HONDURAS": "HN", "HN": "HN",
    "HUNGARY": "HU", "HU": "HU",
    "ICELAND": "IS", "IS": "IS",
    "INDIA": "IN", "IN": "IN",
    "INDONESIA": "ID", "ID": "ID",
    "IRAN": "IR", "IR": "IR",
    "IRAQ": "IQ", "IQ": "IQ",
    "IRELAND": "IE", "IE": "IE",
    "ISRAEL": "IL", "IL": "IL",
    "ITALY": "IT", "IT": "IT",
    "IVORY COAST": "CI", "COTE D'IVOIRE": "CI", "CI": "CI",
    "JAMAICA": "JM", "JM": "JM",
    "JAPAN": "JP", "JP": "JP",
    "JORDAN": "JO", "JO": "JO",
    "KAZAKHSTAN": "KZ", "KZ": "KZ",
    "KENYA": "KE", "KE": "KE",
    "KIRIBATI": "KI", "KI": "KI",
    "KOSOVO": "XK", "XK": "XK",
    "KUWAIT": "KW", "KW": "KW",
    "KYRGYZSTAN": "KG", "KG": "KG",
    "LAOS": "LA", "LA": "LA",
    "LATVIA": "LV", "LV": "LV",
    "LEBANON": "LB", "LB": "LB",
    "LESOTHO": "LS", "LS": "LS",
    "LIBERIA": "LR", "LR": "LR",
    "LIBYA": "LY", "LY": "LY",
    "LIECHTENSTEIN": "LI", "LI": "LI",
    "LITHUANIA": "LT", "LT": "LT",
    "LUXEMBOURG": "LU", "LU": "LU",
    "MADAGASCAR": "MG", "MG": "MG",
    "MALAWI": "MW", "MW": "MW",
    "MALAYSIA": "MY", "MY": "MY",
    "MALDIVES": "MV", "MV": "MV",
    "MALI": "ML", "ML": "ML",
    "MALTA": "MT", "MT": "MT",
    "MARSHALL ISLANDS": "MH", "MH": "MH",
    "MAURITANIA": "MR", "MR": "MR",
    "MAURITIUS": "MU", "MU": "MU",
    "MEXICO": "MX", "MX": "MX",
    "MICRONESIA": "FM", "FM": "FM",
    "MOLDOVA": "MD", "MD": "MD",
    "MONACO": "MC", "MC": "MC",
    "MONGOLIA": "MN", "MN": "MN",
    "MONTENEGRO": "ME", "ME": "ME",
    "MOROCCO": "MA", "MA": "MA",
    "MOZAMBIQUE": "MZ", "MZ": "MZ",
    "MYANMAR": "MM", "BURMA": "MM", "MM": "MM",
    "NAMIBIA": "NA", "NA": "NA",
    "NAURU": "NR", "NR": "NR",
    "NEPAL": "NP", "NP": "NP",
    "NETHERLANDS": "NL", "HOLLAND": "NL", "NL": "NL",
    "NEW ZEALAND": "NZ", "NZ": "NZ",
    "NICARAGUA": "NI", "NI": "NI",
    "NIGER": "NE", "NE": "NE",
    "NIGERIA": "NG", "NG": "NG",
    "NORTH KOREA": "KP", "KP": "KP",
    "NORTH MACEDONIA": "MK", "MACEDONIA": "MK", "MK": "MK",
    "NORWAY": "NO", "NO": "NO",
    "OMAN": "OM", "OM": "OM",
    "PAKISTAN": "PK", "PK": "PK",
    "PALAU": "PW", "PW": "PW",
    "PALESTINE": "PS", "PS": "PS",
    "PANAMA": "PA", "PA": "PA",
    "PAPUA NEW GUINEA": "PG", "PNG": "PG", "PG": "PG",
    "PARAGUAY": "PY", "PY": "PY",
    "PERU": "PE", "PE": "PE",
    "PHILIPPINES": "PH", "PH": "PH",
    "POLAND": "PL", "PL": "PL",
    "PORTUGAL": "PT", "PT": "PT",
    "QATAR": "QA", "QA": "QA",
    "ROMANIA": "RO", "RO": "RO",
    "RUSSIA": "RU", "RU": "RU",
    "RWANDA": "RW", "RW": "RW",
    "SAINT KITTS AND NEVIS": "KN", "KN": "KN",
    "SAINT LUCIA": "LC", "LC": "LC",
    "SAINT VINCENT AND THE GRENADINES": "VC", "VC": "VC",
    "SAMOA": "WS", "WS": "WS",
    "SAN MARINO": "SM", "SM": "SM",
    "SAO TOME AND PRINCIPE": "ST", "ST": "ST",
    "SAUDI ARABIA": "SA", "KSA": "SA", "SA": "SA",
    "SENEGAL": "SN", "SN": "SN",
    "SERBIA": "RS", "RS": "RS",
    "SEYCHELLES": "SC", "SC": "SC",
    "SIERRA LEONE": "SL", "SL": "SL",
    "SINGAPORE": "SG", "SG": "SG",
    "SLOVAKIA": "SK", "SK": "SK",
    "SLOVENIA": "SI", "SI": "SI",
    "SOLOMON ISLANDS": "SB", "SB": "SB",
    "SOMALIA": "SO", "SO": "SO",
    "SOUTH AFRICA": "ZA", "ZA": "ZA",
    "SOUTH KOREA": "KR", "KR": "KR",
    "SOUTH SUDAN": "SS", "SS": "SS",
    "SPAIN": "ES", "ES": "ES",
    "SRI LANKA": "LK", "LK": "LK",
    "SUDAN": "SD", "SD": "SD",
    "SURINAME": "SR", "SR": "SR",
    "SWEDEN": "SE", "SE": "SE",
    "SWITZERLAND": "CH", "CH": "CH",
    "SYRIA": "SY", "SY": "SY",
    "TAIWAN": "TW", "TW": "TW",
    "TAJIKISTAN": "TJ", "TJ": "TJ",
    "TANZANIA": "TZ", "TZ": "TZ",
    "THAILAND": "TH", "TH": "TH",
    "TIMOR-LESTE": "TL", "EAST TIMOR": "TL", "TL": "TL",
    "TOGO": "TG", "TG": "TG",
    "TONGA": "TO", "TO": "TO",
    "TRINIDAD AND TOBAGO": "TT", "TT": "TT",
    "TUNISIA": "TN", "TN": "TN",
    "TURKEY": "TR", "TURKIYE": "TR", "TR": "TR",
    "TURKMENISTAN": "TM", "TM": "TM",
    "TUVALU": "TV", "TV": "TV",
    "UGANDA": "UG", "UG": "UG",
    "UKRAINE": "UA", "UA": "UA",
    "UAE": "AE", "UNITED ARAB EMIRATES": "AE", "DUBAI": "AE", "AE": "AE",
    "UK": "GB", "UNITED KINGDOM": "GB", "GB": "GB", "LONDON": "GB",
    "USA": "US", "UNITED STATES": "US", "US": "US",
    "URUGUAY": "UY", "UY": "UY",
    "UZBEKISTAN": "UZ", "UZ": "UZ",
    "VANUATU": "VU", "VU": "VU",
    "VATICAN CITY": "VA", "VATICAN": "VA", "VA": "VA",
    "VENEZUELA": "VE", "VE": "VE",
    "VIETNAM": "VN", "VN": "VN",
    "YEMEN": "YE", "YE": "YE",
    "ZAMBIA": "ZM", "ZM": "ZM",
    "ZIMBABWE": "ZW", "ZW": "ZW",
    "HONG KONG": "HK", "HK": "HK",
    "MACAU": "MO", "MO": "MO",
    "PUERTO RICO": "PR", "PR": "PR",
    "GREENLAND": "GL", "GL": "GL",
    "GLOBAL": "GLOBAL", "WORLDWIDE": "GLOBAL", "ANYWHERE": "GLOBAL"
};

// 🟢 STRING PARSER FOR GOOGLE SCHEMA
const parseLocationForSchema = (locationString: string) => {
    if (!locationString) return [];

    let cleanStr = locationString.replace(/Remote\s*/i, '').trim();
    if (cleanStr.startsWith('(') && cleanStr.endsWith(')')) {
        cleanStr = cleanStr.slice(1, -1).trim();
    }

    const parsedLocations: { city: string | null, countryCode: string }[] = [];
    const regex = /([a-zA-Z\s]+)(?:\(([^)]+)\))?/g;
    let match;

    while ((match = regex.exec(cleanStr)) !== null) {
        const countryName = match[1].trim().replace(/^,|,$/g, '').trim();
        if (!countryName || countryName.toLowerCase() === 'and') continue;

        const isoCode = COUNTRY_MAP[countryName.toUpperCase()] || null;
        const cities = match[2] ? match[2].split(',').map(c => c.trim()) : [];

        if (cities.length > 0) {
            cities.forEach(city => {
                parsedLocations.push({ city: city, countryCode: isoCode || countryName });
            });
        } else {
            parsedLocations.push({ city: null, countryCode: isoCode || countryName });
        }
    }
    return parsedLocations;
};

// Params type mein 'slug' kar diya
export default async function Layout({ children, params }: { children: React.ReactNode, params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;

  // 👇 YAHAN BHI ID NIKALO
  const slugParts = resolvedParams.slug.split('-');
  const jobId = slugParts[slugParts.length - 1];

  const job = await fetchJobById(jobId);

  if (!job) return <>{children}</>;

  // 🔥 SEO UPDATE: Fetch exact company logo & website
  let exactLogo = null;
  let exactWebsite = null;

  const companyIdentifier = job.source || job.company_name || job.company;
  let exactCompanyName = companyIdentifier || "Confidential";

  if (companyIdentifier) {
    const companySlug = companyIdentifier.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    const companyData = await fetchCompanyBySlug(companySlug);

    if (companyData) {
      exactCompanyName = companyData.name;
      exactLogo = companyData.logo_url;
      exactWebsite = companyData.website;
    } else {
      exactCompanyName = companyIdentifier;
    }
  }

  // 🚀 SEO PHASE 2 & 3 LOGIC START
  const jobDate = new Date(job.date_posted);
  const diffDays = Math.ceil(Math.abs(new Date().getTime() - jobDate.getTime()) / (1000 * 60 * 60 * 24));

  const isExpired = diffDays > 60 || job.active === false;

  let googleEmploymentType = "FULL_TIME";
  if (job.employment_type) {
      const type = job.employment_type.toLowerCase();
      if (type.includes('part')) googleEmploymentType = "PART-TIME";
      else if (type.includes('contract') || type.includes('freelance')) googleEmploymentType = "CONTRACTOR";
      else if (type.includes('temp')) googleEmploymentType = "TEMPORARY";
      else if (type.includes('intern')) googleEmploymentType = "INTERNSHIP";
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Jobs',
        'item': 'https://www.hireskys.com/jobs'
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': job.category,
        'item': `https://www.hireskys.com/jobs?category=${encodeURIComponent(job.category)}`
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': job.title,
        'item': `https://www.hireskys.com/jobs/${createSlug(job.title, job.id)}`
      }
    ]
  };

  // baseSalary sirf tab jab salary pehle se annual ho (lib/salary.ts ka
  // rule: hourly/daily/monthly ya bina-unit rate ko kabhi /yr na banao).
  // "PHP 142,000-$143,997" jaisi string ka unit 'unknown' hai, is liye
  // toAnnualRange null deta hai aur baseSalary poora omit hota hai —
  // pehle wala bare-number regex yahan se "$142/year" bana deta tha.
  const annualSalary = toAnnualRange(job.salary_range);

  // 🌟 SMART LOCATION EXTRACTION FOR SCHEMA
  const parsedSchemaLocations = parseLocationForSchema(job.location);
  const isRemote = job.location?.toLowerCase().includes('remote');

  const googleJobLocations = parsedSchemaLocations.length > 0 ? parsedSchemaLocations.map(loc => {
      const locObj: any = { '@type': 'Place', 'address': { '@type': 'PostalAddress' } };
      if (loc.countryCode === 'GLOBAL') return null;
      if (loc.city) locObj.address.addressLocality = loc.city;
      if (loc.countryCode) locObj.address.addressCountry = loc.countryCode;
      if (!loc.city && !loc.countryCode) locObj.address.addressCountry = "US";
      return locObj;
  }).filter(Boolean) : [{ '@type': 'Place', 'address': { '@type': 'PostalAddress', 'addressCountry': 'US' } }];

  let applicantReqs = parsedSchemaLocations
      .filter(loc => loc.countryCode && loc.countryCode !== 'GLOBAL')
      .map(loc => ({ '@type': 'Country', 'name': loc.countryCode }));

  const isGlobal = job.location?.toLowerCase().includes('global') ||
                   job.location?.toLowerCase().includes('worldwide') ||
                   job.location?.toLowerCase().includes('anywhere') ||
                   (isRemote && applicantReqs.length === 0);

  if (isGlobal) {
      applicantReqs = [
          { '@type': 'Country', 'name': 'US' },
          { '@type': 'Country', 'name': 'GB' },
          { '@type': 'Country', 'name': 'CA' },
          { '@type': 'Country', 'name': 'AU' },
          { '@type': 'Country', 'name': 'IN' },
          { '@type': 'Country', 'name': 'DE' }
      ];
  }

  // 🌟 GOOGLE JOBS SCHEMA (JSON-LD)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.date_posted,
    validThrough: isExpired
        ? new Date(new Date().getTime() - 24 * 60 * 60 * 1000).toISOString()
        : new Date(new Date(job.date_posted).getTime() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    employmentType: googleEmploymentType,
    hiringOrganization: {
      '@type': 'Organization',
      name: exactCompanyName,
      ...(exactLogo && { logo: exactLogo }),
      ...(exactWebsite && { sameAs: exactWebsite })
    },
    jobLocation: googleJobLocations.length > 0 ? googleJobLocations : undefined,
    ...(annualSalary && {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: annualSalary.currency === 'unknown' ? 'USD' : annualSalary.currency,
        value: {
          '@type': 'QuantitativeValue',
          value: annualSalary.min,
          minValue: annualSalary.min,
          maxValue: annualSalary.max,
          unitText: 'YEAR'
        }
      }
    }),
    ...(applicantReqs.length > 0 && { applicantLocationRequirements: applicantReqs }),
    ...(isRemote && { jobLocationType: 'TELECOMMUTE' })
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {children}
    </>
  );
}
