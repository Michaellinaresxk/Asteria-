import axios from 'axios';

export interface NasaImageItem {
  links?: Array<{ href: string }>;
}

export interface NasaSearchResponse {
  collection: {
    items: NasaImageItem[];
  };
}

const nasaClient = axios.create({
  baseURL: 'https://images-api.nasa.gov',
  timeout: 10000,
});

function toHttps(url: string): string {
  return url.replace(/^http:\/\//i, 'https://');
}

export async function searchPlanetImages(planet: string): Promise<NasaImageItem[]> {
  const { data } = await nasaClient.get<NasaSearchResponse>('/search', {
    params: {
      q: planet,
      media_type: 'image',
      page_size: 24,
    },
  });

  return (data.collection?.items ?? []).map((item) => ({
    ...item,
    links: item.links?.map((link) => ({ ...link, href: toHttps(link.href) })),
  }));
}
