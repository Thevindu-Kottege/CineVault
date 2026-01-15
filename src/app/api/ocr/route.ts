import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(request: Request) {
    try {
        const { image } = await request.json(); // base64 image
        if (!image) {
            return NextResponse.json({ error: 'No image provided' }, { status: 400 });
        }

        const auth = new google.auth.GoogleAuth({
            credentials: JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS || '{}'),
            scopes: ['https://www.googleapis.com/auth/cloud-platform'],
        });

        const vision = google.vision({ version: 'v1', auth });

        const [response] = await vision.images.annotate({
            requestBody: {
                requests: [
                    {
                        image: { content: image.split(',')[1] },
                        features: [{ type: 'TEXT_DETECTION' }],
                    },
                ],
            },
        }) as any;

        const annotations = response.data.responses[0].textAnnotations;
        const text = annotations && annotations.length > 0 ? annotations[0].description : '';

        return NextResponse.json({ text });
    } catch (error: any) {
        console.error('OCR Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
