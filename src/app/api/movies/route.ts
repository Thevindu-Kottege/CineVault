import { NextResponse } from 'next/server';
import { getMovies, addMovie, incrementOrderCounts, deleteMovie } from '@/lib/sheets';

export async function GET() {
    try {
        const movies = await getMovies();
        return NextResponse.json(movies);
    } catch (error: any) {
        console.error('[API/MOVIES] GET Error:', error.message);
        return NextResponse.json({ error: error.message || 'Failed to fetch movies' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const movie = await request.json();
        const result = await addMovie(movie);
        return NextResponse.json(result);
    } catch (error: any) {
        console.error('[API/MOVIES] POST Error:', error.message);
        return NextResponse.json({ error: error.message || 'Failed to add movie' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const { items } = await request.json();
        await incrementOrderCounts(items);
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('[API/MOVIES] PATCH Error:', error.message);
        return NextResponse.json({ error: error.message || 'Failed to update order counts' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { title } = await request.json();
        await deleteMovie(title);
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('[API/MOVIES] DELETE Error:', error.message);
        return NextResponse.json({ error: error.message || 'Failed to delete movie' }, { status: 500 });
    }
}
