import {fetchPublic} from '@/lib/markdown';

const previewHistoryIds = new Set([
  'f3c78db9-5108-4d65-af4f-b2acfd8b5483', // Pasaje Roselli
  '42257027-a0ab-40f4-8179-0d800ed7913e', // Cándido López 1012
]);

type MicrositeStatus = {status?: string; available?: boolean};
type PublicMicrositeSummary = {
  _id: string;
  title?: string;
  type?: string;
  address?: string;
  barrio?: string;
  locality?: {_id: string; name: string};
  specs?: {
    rooms?: number;
    bedrooms?: number;
    bathrooms?: number;
    coveredSquareMeters?: number;
    totalSquareMeters?: number;
    garageCount?: number;
  };
  imgCover?: {thumbWeb?: string; contentApproved?: boolean};
  microsite?: MicrositeStatus;
};

function isPreviewHistoryId(id: string) {
  return process.env.VERCEL_ENV === 'preview' && previewHistoryIds.has(id);
}

export function isPreviewHistoricalRental(id: string, microsite?: MicrositeStatus) {
  return isPreviewHistoryId(id) && microsite?.status === 'ALQUILADA' && microsite.available === false;
}

export async function getPreviewHistoricalRental(id: string) {
  if (!isPreviewHistoryId(id)) return null;
  // Preview uses only the already-public microsite summary while the Rentia
  // detail policy is still being tested separately.
  const catalog = await fetchPublic<{items?: PublicMicrositeSummary[]}>('/property/public/microsites');
  const item = catalog?.items?.find(property => property._id === id);
  if (!item || !isPreviewHistoricalRental(id, item.microsite)) return null;

  return {
    _id: item._id,
    title: item.title,
    type: item.type,
    address: item.address,
    barrio: item.barrio,
    locality: item.locality,
    specs: item.specs,
    imgCover: item.imgCover,
    status: 'ALQUILADO',
    available: false,
    publishForRent: false,
    publishForSale: false,
  };
}
