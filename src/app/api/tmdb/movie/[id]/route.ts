import { NextResponse } from 'next/server';
import axios from 'axios';
import { TMDB_BASE_URL } from '@/constants';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY || process.env.TMDB_API_KEY;

    if (!apiKey) {
        console.error('[API/TMDB/MOVIE] API Key is missing');
        return NextResponse.json({ error: 'TMDb API Key not configured' }, { status: 500 });
    }

    try {
        const response = await axios.get(`${TMDB_BASE_URL}/movie/${id}`, {
            params: {
                api_key: apiKey,
                append_to_response: 'videos',
            },
        });
        return NextResponse.json(response.data);
    } catch (error: any) {
        console.error('[API/TMDB/MOVIE] Error:', error.response?.data || error.message);
        return NextResponse.json(
            { error: error.response?.data?.status_message || 'Failed to fetch movie details' },
            { status: error.response?.status || 500 }
        );
    }
}
