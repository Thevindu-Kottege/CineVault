import { NextResponse } from 'next/server';
import axios from 'axios';
import { TMDB_BASE_URL } from '@/constants';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY || process.env.TMDB_API_KEY;

    if (!query) {
        return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    if (!apiKey) {
        console.error('[API/TMDB/SEARCH] API Key is missing in environment variables');
        return NextResponse.json({ error: 'TMDb API Key not configured' }, { status: 500 });
    }

    try {
        const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
            params: {
                api_key: apiKey,
                query: query,
            },
        });
        return NextResponse.json(response.data);
    } catch (error: any) {
        console.error('[API/TMDB/SEARCH] Error:', error.response?.data || error.message);
        return NextResponse.json(
            { error: error.response?.data?.status_message || 'Failed to search TMDb' },
            { status: error.response?.status || 500 }
        );
    }
}
