import axios from 'axios';
import { TMDB_IMAGE_BASE_URL } from '@/constants';
import { TMDbMovie } from '@/types';

/**
 * Client-side TMDb helper. 
 * Calls our internal proxy routes to protect the API key and avoid CORS issues.
 */

export const GENRE_MAP: Record<number, string> = {
    28: 'Action',
    12: 'Adventure',
    16: 'Animation',
    35: 'Comedy',
    80: 'Crime',
    99: 'Documentary',
    18: 'Drama',
    10751: 'Family',
    14: 'Fantasy',
    36: 'History',
    27: 'Horror',
    10402: 'Music',
    9648: 'Mystery',
    10749: 'Romance',
    878: 'Sci-Fi',
    10770: 'TV Movie',
    53: 'Thriller',
    10752: 'War',
    37: 'Western'
};

export const searchMovies = async (query: string): Promise<TMDbMovie[]> => {
    try {
        const response = await axios.get('/api/tmdb/search', {
            params: { query },
        });
        return response.data.results;
    } catch (error: any) {
        console.error('TMDb Proxy Search Error:', error.response?.data?.error || error.message);
        return [];
    }
};

export const getMovieDetails = async (id: number) => {
    try {
        const response = await axios.get(`/api/tmdb/movie/${id}`);
        return response.data;
    } catch (error: any) {
        console.error('TMDb Proxy Details Error:', error.response?.data?.error || error.message);
        throw error;
    }
};

export const getImageUrl = (path: string | null | undefined, size: string = 'w500') => {
    if (!path) return null;
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
};
