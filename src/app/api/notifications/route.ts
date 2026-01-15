import { NextResponse } from 'next/server';
import { getNotifications, addNotificationToSheet } from '@/lib/sheets';

export async function GET() {
    try {
        const notifications = await getNotifications();
        return NextResponse.json(notifications);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const notif = await request.json();
        await addNotificationToSheet(notif);
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
