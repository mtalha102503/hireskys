"use client";

import { useState, useEffect, useRef } from 'react';
import { searchCompanies } from '@/lib/typesenseCompanies';   // 👈 YE LINE ADD KARO
import { getLiveActiveJobCounts } from '@/lib/companyJobCounts';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

// data/countries.ts
export const COUNTRIES = [
  { name: 'Afghanistan', flag: '🇦🇫' },
  { name: 'Albania', flag: '🇦🇱' },
  { name: 'Algeria', flag: '🇩🇿' },
  { name: 'Andorra', flag: '🇦🇩' },
  { name: 'Angola', flag: '🇦🇴' },
  { name: 'Antigua and Barbuda', flag: '🇦🇬' },
  { name: 'Argentina', flag: '🇦🇷' },
  { name: 'Armenia', flag: '🇦🇲' },
  { name: 'Australia', flag: '🇦🇺' },
  { name: 'Austria', flag: '🇦🇹' },
  { name: 'Azerbaijan', flag: '🇦🇿' },
  { name: 'Bahamas', flag: '🇧🇸' },
  { name: 'Bahrain', flag: '🇧🇭' },
  { name: 'Bangladesh', flag: '🇧🇩' },
  { name: 'Barbados', flag: '🇧🇧' },
  { name: 'Belarus', flag: '🇧🇾' },
  { name: 'Belgium', flag: '🇧🇪' },
  { name: 'Belize', flag: '🇧🇿' },
  { name: 'Benin', flag: '🇧🇯' },
  { name: 'Bhutan', flag: '🇧🇹' },
  { name: 'Bolivia', flag: '🇧🇴' },
  { name: 'Bosnia and Herzegovina', flag: '🇧🇦' },
  { name: 'Botswana', flag: '🇧🇼' },
  { name: 'Brazil', flag: '🇧🇷' },
  { name: 'Brunei', flag: '🇧🇳' },
  { name: 'Bulgaria', flag: '🇧🇬' },
  { name: 'Burkina Faso', flag: '🇧🇫' },
  { name: 'Burundi', flag: '🇧🇮' },
  { name: 'Cabo Verde', flag: '🇨🇻' },
  { name: 'Cambodia', flag: '🇰🇭' },
  { name: 'Cameroon', flag: '🇨🇲' },
  { name: 'Canada', flag: '🇨🇦' },
  { name: 'Central African Republic', flag: '🇨🇫' },
  { name: 'Chad', flag: '🇹🇩' },
  { name: 'Chile', flag: '🇨🇱' },
  { name: 'China', flag: '🇨🇳' },
  { name: 'Colombia', flag: '🇨🇴' },
  { name: 'Comoros', flag: '🇰🇲' },
  { name: 'Congo (Congo-Brazzaville)', flag: '🇨🇬' },
  { name: 'Costa Rica', flag: '🇨🇷' },
  { name: 'Croatia', flag: '🇭🇷' },
  { name: 'Cuba', flag: '🇨🇺' },
  { name: 'Cyprus', flag: '🇨🇾' },
  { name: 'Czechia (Czech Republic)', flag: '🇨🇿' },
  { name: 'Democratic Republic of the Congo', flag: '🇨🇩' },
  { name: 'Denmark', flag: '🇩🇰' },
  { name: 'Djibouti', flag: '🇩🇯' },
  { name: 'Dominica', flag: '🇩🇲' },
  { name: 'Dominican Republic', flag: '🇩🇴' },
  { name: 'Ecuador', flag: '🇪🇨' },
  { name: 'Egypt', flag: '🇪🇬' },
  { name: 'El Salvador', flag: '🇸🇻' },
  { name: 'Equatorial Guinea', flag: '🇬🇶' },
  { name: 'Eritrea', flag: '🇪🇷' },
  { name: 'Estonia', flag: '🇪🇪' },
  { name: 'Eswatini', flag: '🇸🇿' },
  { name: 'Ethiopia', flag: '🇪🇹' },
  { name: 'Fiji', flag: '🇫🇯' },
  { name: 'Finland', flag: '🇫🇮' },
  { name: 'France', flag: '🇫🇷' },
  { name: 'Gabon', flag: '🇬🇦' },
  { name: 'Gambia', flag: '🇬🇲' },
  { name: 'Georgia', flag: '🇬🇪' },
  { name: 'Germany', flag: '🇩🇪' },
  { name: 'Ghana', flag: '🇬🇭' },
  { name: 'Greece', flag: '🇬🇷' },
  { name: 'Grenada', flag: '🇬🇩' },
  { name: 'Guatemala', flag: '🇬🇹' },
  { name: 'Guinea', flag: '🇬🇳' },
  { name: 'Guinea-Bissau', flag: '🇬🇼' },
  { name: 'Guyana', flag: '🇬🇾' },
  { name: 'Haiti', flag: '🇭🇹' },
  { name: 'Honduras', flag: '🇭🇳' },
  { name: 'Hungary', flag: '🇭🇺' },
  { name: 'Iceland', flag: '🇮🇸' },
  { name: 'India', flag: '🇮🇳' },
  { name: 'Indonesia', flag: '🇮🇩' },
  { name: 'Iran', flag: '🇮🇷' },
  { name: 'Iraq', flag: '🇮🇶' },
  { name: 'Ireland', flag: '🇮🇪' },
  { name: 'Israel', flag: '🇮🇱' },
  { name: 'Italy', flag: '🇮🇹' },
  { name: 'Jamaica', flag: '🇯🇲' },
  { name: 'Japan', flag: '🇯🇵' },
  { name: 'Jordan', flag: '🇯🇴' },
  { name: 'Kazakhstan', flag: '🇰🇿' },
  { name: 'Kenya', flag: '🇰🇪' },
  { name: 'Kiribati', flag: '🇰🇮' },
  { name: 'Kuwait', flag: '🇰🇼' },
  { name: 'Kyrgyzstan', flag: '🇰🇬' },
  { name: 'Laos', flag: '🇱🇦' },
  { name: 'Latvia', flag: '🇱🇻' },
  { name: 'Lebanon', flag: '🇱🇧' },
  { name: 'Lesotho', flag: '🇱🇸' },
  { name: 'Liberia', flag: '🇱🇷' },
  { name: 'Libya', flag: '🇱🇾' },
  { name: 'Liechtenstein', flag: '🇱🇮' },
  { name: 'Lithuania', flag: '🇱🇹' },
  { name: 'Luxembourg', flag: '🇱🇺' },
  { name: 'Madagascar', flag: '🇲🇬' },
  { name: 'Malawi', flag: '🇲🇼' },
  { name: 'Malaysia', flag: '🇲🇾' },
  { name: 'Maldives', flag: '🇲🇻' },
  { name: 'Mali', flag: '🇲🇱' },
  { name: 'Malta', flag: '🇲🇹' },
  { name: 'Marshall Islands', flag: '🇲🇭' },
  { name: 'Mauritania', flag: '🇲🇷' },
  { name: 'Mauritius', flag: '🇲🇺' },
  { name: 'Mexico', flag: '🇲🇽' },
  { name: 'Micronesia', flag: '🇫🇲' },
  { name: 'Moldova', flag: '🇲🇩' },
  { name: 'Monaco', flag: '🇲🇨' },
  { name: 'Mongolia', flag: '🇲🇳' },
  { name: 'Montenegro', flag: '🇲🇪' },
  { name: 'Morocco', flag: '🇲🇦' },
  { name: 'Mozambique', flag: '🇲🇿' },
  { name: 'Myanmar (formerly Burma)', flag: '🇲🇲' },
  { name: 'Namibia', flag: '🇳🇦' },
  { name: 'Nauru', flag: '🇳🇷' },
  { name: 'Nepal', flag: '🇳🇵' },
  { name: 'Netherlands', flag: '🇳🇱' },
  { name: 'New Zealand', flag: '🇳🇿' },
  { name: 'Nicaragua', flag: '🇳🇮' },
  { name: 'Niger', flag: '🇳🇪' },
  { name: 'Nigeria', flag: '🇳🇬' },
  { name: 'North Korea', flag: '🇰🇵' },
  { name: 'North Macedonia', flag: '🇲🇰' },
  { name: 'Norway', flag: '🇳🇴' },
  { name: 'Oman', flag: '🇴🇲' },
  { name: 'Pakistan', flag: '🇵🇰' },
  { name: 'Palau', flag: '🇵🇼' },
  { name: 'Palestine State', flag: '🇵🇸' },
  { name: 'Panama', flag: '🇵🇦' },
  { name: 'Papua New Guinea', flag: '🇵🇬' },
  { name: 'Paraguay', flag: '🇵🇾' },
  { name: 'Peru', flag: '🇵🇪' },
  { name: 'Philippines', flag: '🇵🇭' },
  { name: 'Poland', flag: '🇵🇱' },
  { name: 'Portugal', flag: '🇵🇹' },
  { name: 'Qatar', flag: '🇶🇦' },
  { name: 'Romania', flag: '🇷🇴' },
  { name: 'Russia', flag: '🇷🇺' },
  { name: 'Rwanda', flag: '🇷🇼' },
  { name: 'Saint Kitts and Nevis', flag: '🇰🇳' },
  { name: 'Saint Lucia', flag: '🇱🇨' },
  { name: 'Saint Vincent and the Grenadines', flag: '🇻🇨' },
  { name: 'Samoa', flag: '🇼🇸' },
  { name: 'San Marino', flag: '🇸🇲' },
  { name: 'Sao Tome and Principe', flag: '🇸🇹' },
  { name: 'Saudi Arabia', flag: '🇸🇦' },
  { name: 'Senegal', flag: '🇸🇳' },
  { name: 'Serbia', flag: '🇷🇸' },
  { name: 'Seychelles', flag: '🇸🇨' },
  { name: 'Sierra Leone', flag: '🇸🇱' },
  { name: 'Singapore', flag: '🇸🇬' },
  { name: 'Slovakia', flag: '🇸🇰' },
  { name: 'Slovenia', flag: '🇸🇮' },
  { name: 'Solomon Islands', flag: '🇸🇧' },
  { name: 'Somalia', flag: '🇸🇴' },
  { name: 'South Africa', flag: '🇿🇦' },
  { name: 'South Korea', flag: '🇰🇷' },
  { name: 'South Sudan', flag: '🇸🇸' },
  { name: 'Spain', flag: '🇪🇸' },
  { name: 'Sri Lanka', flag: '🇱🇰' },
  { name: 'Sudan', flag: '🇸🇩' },
  { name: 'Suriname', flag: '🇸🇷' },
  { name: 'Sweden', flag: '🇸🇪' },
  { name: 'Switzerland', flag: '🇨🇭' },
  { name: 'Syria', flag: '🇸🇾' },
  { name: 'Taiwan', flag: '🇹🇼' },
  { name: 'Tajikistan', flag: '🇹🇯' },
  { name: 'Tanzania', flag: '🇹🇿' },
  { name: 'Thailand', flag: '🇹🇭' },
  { name: 'Timor-Leste', flag: '🇹🇱' },
  { name: 'Togo', flag: '🇹🇬' },
  { name: 'Tonga', flag: '🇹🇴' },
  { name: 'Trinidad and Tobago', flag: '🇹🇹' },
  { name: 'Tunisia', flag: '🇹🇳' },
  { name: 'Turkey', flag: '🇹🇷' },
  { name: 'Turkmenistan', flag: '🇹🇲' },
  { name: 'Tuvalu', flag: '🇹🇻' },
  { name: 'Uganda', flag: '🇺🇬' },
  { name: 'Ukraine', flag: '🇺🇦' },
  { name: 'United Arab Emirates', flag: '🇦🇪' },
  { name: 'United Kingdom', flag: '🇬🇧' },
  { name: 'United States', flag: '🇺🇸' },
  { name: 'Uruguay', flag: '🇺🇾' },
  { name: 'Uzbekistan', flag: '🇺🇿' },
  { name: 'Vanuatu', flag: '🇻🇺' },
  { name: 'Vatican City', flag: '🇻🇦' },
  { name: 'Venezuela', flag: '🇻🇪' },
  { name: 'Vietnam', flag: '🇻🇳' },
  { name: 'Yemen', flag: '🇾🇪' },
  { name: 'Zambia', flag: '🇿🇲' },
  { name: 'Zimbabwe', flag: '🇿🇼' }
];

export default function CompaniesClient({
  initialCompanies,
  initialTotalCompanies,
  initialHasMore,
}: {
  initialCompanies: any[];
  initialTotalCompanies: number;
  initialHasMore: boolean;
}) {
  const [companies, setCompanies] = useState<any[]>(initialCompanies || []);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialHasMore ?? true);
  const [sortOption, setSortOption] = useState('a-z'); 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [totalCompanies, setTotalCompanies] = useState(initialTotalCompanies || 0);
  const [filterCountry, setFilterCountry] = useState('All');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const isFirstRender = useRef(true);
 
  const sortOptionsData: Record<string, { text: string }> = {
    'a-z': { text: 'Alphabetical (A-Z)' },
    'z-a': { text: 'Alphabetical (Z-A)' },
    'newest': { text: 'Newest Arrivals' },
    'most-jobs': { text: 'Most Jobs Posted' },
    'highest-salary': { text: 'Highest Salaries' }
  };
  
  const LIMIT = 30;

  const fetchCompanies = async (currentPage: number, currentSort: string, isReset = false) => {
    setLoading(true);

    try {
      const { companies: finalCompanies, found } = await searchCompanies({
        page: currentPage + 1, // Typesense 1-indexed hai, humara state 0-indexed hai
        perPage: LIMIT,
        sortOption: currentSort,
        country: filterCountry,
      });

      // Override the stale stored activeJobsCount with the live active-jobs
      // query so the badge always agrees with the detail page Jobs tab.
      const liveCounts = await getLiveActiveJobCounts(finalCompanies.map((c) => c.name));
      const companiesWithLiveCounts = finalCompanies.map((c) => ({
        ...c,
        activeJobsCount: liveCounts[c.name] >= 0 ? liveCounts[c.name] : c.activeJobsCount,
      }));

      if (isReset || currentPage === 0) {
        setCompanies(companiesWithLiveCounts);
        setTotalCompanies(found);
      } else {
        setCompanies((prev) => [...prev, ...companiesWithLiveCounts]);
      }

      setHasMore(finalCompanies.length === LIMIT);
    } catch (err) {
      console.error('fetchCompanies typesense error', err);
      if (isReset || currentPage === 0) setCompanies([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
};
useEffect(() => {
  if (isFirstRender.current) {
    isFirstRender.current = false;
    return; // Server ne pehle se hi default (a-z, All) data de diya hai — dobara mat maango
  }
  setPage(0);
  setHasMore(true);
  fetchCompanies(0, sortOption, true);
}, [sortOption, filterCountry]); 

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchCompanies(nextPage, sortOption, false);
  };

  return (
    <>
      <Navbar />

      <div className="hs-wrap py-6">
        <h1 className="hs-h1">
          Discover Top Companies
        </h1>
        <p className="mt-2">
          Explore <strong>{totalCompanies > 0 ? totalCompanies : '...'}</strong> global companies and startups hiring the best remote talent right now.
        </p>
        <p className="mt-3">
          <Link href="/add-company" className="hs-btn-orange">
            Add Your Company
          </Link>
        </p>

        <div className="hs-toolbar mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* Location Filter */}
          <div className="relative">
            <div className="flex items-center gap-2">
              <label>Location:</label>
              <div className="w-56">
                <button
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                  className="hs-input text-left truncate cursor-pointer"
                >
                  {filterCountry === 'All' ? 'Any Country' : filterCountry} ▾
                </button>
              </div>
            </div>

            {showCountryDropdown && (
              <div className="absolute left-0 mt-1 w-64 bg-white border border-[#999999] z-50">
                <div className="p-2 border-b border-[#dddddd]">
                  <input
                    type="text"
                    placeholder="Search country..."
                    className="hs-input"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                  />
                </div>
                <ul className="max-h-60 overflow-y-auto">
                  <li onClick={() => { setFilterCountry('All'); setShowCountryDropdown(false); }} className="px-3 py-2 hover:bg-[#eef4fb] cursor-pointer">
                    Any Country
                  </li>
                  {COUNTRIES.filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase())).map((c) => (
                    <li
                      key={c.name}
                      onClick={() => { setFilterCountry(c.name); setShowCountryDropdown(false); }}
                      className="px-3 py-2 hover:bg-[#eef4fb] cursor-pointer"
                    >
                      {c.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-2">
            <label htmlFor="sort-filter">
              Sort by:
            </label>
            <div className="relative w-56">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="hs-input text-left truncate cursor-pointer"
              >
                {sortOptionsData[sortOption].text} ▾
              </button>

              {isDropdownOpen && (
                <ul className="absolute left-0 top-full mt-1 w-full bg-white border border-[#999999] z-50">
                  {Object.entries(sortOptionsData).map(([key, data]) => (
                    <li key={key}>
                      <button
                        onClick={() => {
                          setSortOption(key);
                          setIsDropdownOpen(false);
                        }}
                        className="block w-full px-3 py-2 text-left hover:bg-[#eef4fb] cursor-pointer"
                      >
                        {data.text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {isDropdownOpen && <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)}></div>}
          {showCountryDropdown && <div className="fixed inset-0 z-10" onClick={() => setShowCountryDropdown(false)}></div>}
        </div>

        <div className="mt-6">
          {companies.map((company, index) => (
            <div key={`${company.slug}-${index}`} className="mb-7">
              <h3>
                <Link href={`/companies/${company.slug}`} className="hs-job-title">
                  {company.name}
                </Link>
              </h3>
              <div className="text-sm mt-0.5">
                <span className="hs-company">{company.industry || "Tech & Innovation"}</span>
                {' – '}
                <span className="hs-location">{company.location || "Remote / Global"}</span>
              </div>
              <p className="mt-1">
                {company.description || `Join ${company.name} and work on exciting new projects with a dynamic global team.`}
              </p>
              <p className="hs-meta text-sm mt-1">
                {company.activeJobsCount} Open {company.activeJobsCount === 1 ? 'Role' : 'Roles'}
                {' • '}
                {company.avgSalaryStr !== 'Not Disclosed' ? (
                  <>Avg: <span className="hs-salary">{company.avgSalaryStr}</span></>
                ) : (
                  'Not Disclosed'
                )}
                {' • '}
                <Link href={`/companies/${company.slug}`} className="hs-link">
                  View Company
                </Link>
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          {loading ? (
            <p className="hs-meta">Loading Companies...</p>
          ) : hasMore ? (
            <button onClick={handleLoadMore} className="hs-btn-green cursor-pointer">
              Load More Companies
            </button>
          ) : (
            <p className="hs-meta">
              You've reached the end!
            </p>
          )}
        </div>
      </div>
    </>
  );
}
