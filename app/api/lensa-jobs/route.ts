import { NextResponse } from 'next/server';

// Lensa Connect job backfill — server-side proxy so the API key never
// reaches client-side JS. Fail soft: any error returns { jobs: [] } with
// 200 so the homepage never breaks because Lensa is down.
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const LENSA_API_BASE = 'https://connect.lensa.com/jobs-api/v1/job-adverts';
const FETCH_TIMEOUT_MS = 4000;

type LensaAdvert = {
  unique_id?: string;
  cleaned_job_title?: string;
  description_digest?: string;
  city?: string;
  state?: string;
  company?: string;
  incoming_click_url?: string;
};

export async function GET(request: Request) {
  const empty = () =>
    NextResponse.json(
      { jobs: [] },
      { headers: { 'Cache-Control': 'no-store' } }
    );

  const apiKey = process.env.LENSA_API_KEY;
  const campaignId = process.env.LENSA_CAMPAIGN_ID;
  if (!apiKey || !campaignId) {
    console.error('Lensa: LENSA_API_KEY / LENSA_CAMPAIGN_ID missing');
    return empty();
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const rawLimit = parseInt(searchParams.get('limit') || '8', 10);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(Math.max(rawLimit, 1), 20)
    : 8;

  const url = new URL(LENSA_API_BASE);
  url.searchParams.append('sdk_access_key', apiKey);
  url.searchParams.append('campaign_id', campaignId);
  url.searchParams.append('limit', String(limit));
  // Always remote-only; never send city/state/postal_code with it.
  url.searchParams.append('remote_only', 'true');
  if (q) url.searchParams.append('job_title', q);

  try {
    const res = await fetch(url.toString(), {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      console.error('Lensa: upstream status', res.status);
      return empty();
    }

    const data = await res.json();
    const adverts: LensaAdvert[] = Array.isArray(data?.job_adverts)
      ? data.job_adverts
      : [];

    const jobs = adverts
      .filter((ad) => ad?.incoming_click_url && ad?.cleaned_job_title)
      .slice(0, limit)
      .map((ad) => ({
        id: ad.unique_id || ad.incoming_click_url,
        title: ad.cleaned_job_title,
        company: ad.company || 'Partner Employer',
        city: ad.city || 'Remote',
        state: ad.state || '',
        description: (ad.description_digest || '').trim(),
        url: ad.incoming_click_url,
      }));

    return NextResponse.json(
      { jobs },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Lensa: fetch failed', error);
    return empty();
  }
}
