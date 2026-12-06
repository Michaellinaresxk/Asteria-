import axios from 'axios';

import { NASA_API_KEY } from './nasaApi';
import type { ApodResponse } from '@/shared/types/astronomy';

export async function getAstronomyPictureOfDay(): Promise<ApodResponse> {
  try {
    const { data } = await axios.get<ApodResponse>('https://api.nasa.gov/planetary/apod', {
      params: { api_key: NASA_API_KEY },
      timeout: 15000,
    });
    return data;
  } catch (error) {
    const status = (error as { response?: { status?: number } }).response?.status;
    if (status === 429) throw new Error('Límite de peticiones de la NASA. Configura VITE_NASA_API_KEY o espera unos minutos.');
    throw error;
  }
}
