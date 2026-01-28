import { google } from 'googleapis';
import { Movie } from '@/types';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

async function getSheetsClient() {
    const creds = process.env.GOOGLE_SHEETS_CREDENTIALS;
    if (!creds) {
        throw new Error('GOOGLE_SHEETS_CREDENTIALS is missing in .env.local');
    }

    try {
        const credentials = JSON.parse(creds);
        if (credentials.private_key) {
            credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
        }
        const auth = new google.auth.GoogleAuth({
            credentials,
            scopes: SCOPES,
        });
        return google.sheets({ version: 'v4', auth });
    } catch (err: any) {

        console.error('[SHEETS] JSON Parse Error for credentials:', err.message);
        throw new Error(`Failed to parse GOOGLE_SHEETS_CREDENTIALS. ${err.message}. Ensure it is a valid single-line JSON string.`);
    }
}

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_ID;

export async function getMovies(): Promise<Movie[]> {
    if (!SPREADSHEET_ID) {
        throw new Error('GOOGLE_SHEETS_ID is missing in .env.local');
    }
    const sheets = await getSheetsClient();
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Sheet1!A2:M',
        });

        const rows = response.data.values;
        if (!rows) return [];

        return rows.map((row) => ({
            title: row[0],
            genre: row[1],
            language: row[2],
            releaseDate: row[3],
            rating: parseFloat(row[4]) || 0,
            posterUrl: row[5],
            quantity: parseInt(row[6]) || 1,
            format: row[7],
            trailerUrl: row[8],
            backdropUrl: row[9],
            overview: row[10],
            tmdbId: parseInt(row[11]) || 0,
            orderCount: parseInt(row[12]) || 0,
        }));
    } catch (err: any) {
        if (err.message?.includes('Range')) {
            throw new Error('Could not find "Sheet1" in your Google Sheet. Ensure your tab is named exactly "Sheet1".');
        }
        throw err;
    }
}

export async function addMovie(movie: Movie) {
    const sheets = await getSheetsClient();
    const movies = await getMovies();

    const existingIndex = movies.findIndex(m => m.title.toLowerCase() === movie.title.toLowerCase());

    if (existingIndex !== -1) {
        // Increment quantity and update all metadata
        const existing = movies[existingIndex];
        const newQuantity = (existing.quantity || 1) + 1;
        const rowNumber = existingIndex + 2;

        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: `Sheet1!A${rowNumber}:M${rowNumber}`,
            valueInputOption: 'RAW',
            requestBody: {
                values: [[
                    movie.title,
                    movie.genre || existing.genre,
                    movie.language || existing.language,
                    movie.releaseDate || existing.releaseDate,
                    movie.rating || existing.rating,
                    movie.posterUrl || existing.posterUrl,
                    newQuantity,
                    movie.format || existing.format || 'DVD',
                    movie.trailerUrl || existing.trailerUrl || '',
                    movie.backdropUrl || existing.backdropUrl || '',
                    movie.overview || existing.overview || '',
                    movie.tmdbId || existing.tmdbId || '',
                    existing.orderCount || 0,
                ]],
            },
        });
        return { ...existing, ...movie, quantity: newQuantity };
    } else {
        // ... (existing append logic)
        // Add new row
        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Sheet1!A2:M',
            valueInputOption: 'RAW',
            requestBody: {
                values: [
                    [
                        movie.title,
                        movie.genre,
                        movie.language,
                        movie.releaseDate,
                        movie.rating,
                        movie.posterUrl,
                        1, // Initial quantity
                        movie.format || 'DVD',
                        movie.trailerUrl || '',
                        movie.backdropUrl || '',
                        movie.overview || '',
                        movie.tmdbId || '',
                        0, // Initial order count
                    ],
                ],
            },
        });
        return { ...movie, quantity: 1, orderCount: 0 };
    }
}

export async function incrementOrderCounts(items: Movie[]) {
    if (!SPREADSHEET_ID) return;
    const sheets = await getSheetsClient();
    const movies = await getMovies();

    for (const item of items) {
        // Find row by title and format to ensure uniqueness
        const index = movies.findIndex(m => m.title.toLowerCase() === item.title.toLowerCase() && m.format === item.format);
        if (index !== -1) {
            const rowNumber = index + 2;
            const newOrderCount = (movies[index].orderCount || 0) + 1;
            await sheets.spreadsheets.values.update({
                spreadsheetId: SPREADSHEET_ID,
                range: `Sheet1!M${rowNumber}`,
                valueInputOption: 'RAW',
                requestBody: {
                    values: [[newOrderCount]],
                },
            });
        }
    }
}

export async function deleteMovie(title: string) {
    const sheets = await getSheetsClient();
    const movies = await getMovies();
    const existingIndex = movies.findIndex(m => m.title.toLowerCase() === title.toLowerCase());

    if (existingIndex === -1) return;

    // Deleting a row in Google Sheets API is a bit complex with batchUpdate
    // For simplicity, we might just clear the row or use batchUpdate
    const rowNumber = existingIndex + 1; // 0-indexed for batchUpdate

    await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: {
            requests: [
                {
                    deleteDimension: {
                        range: {
                            sheetId: 0, // Assuming Sheet1 is 0
                            dimension: 'ROWS',
                            startIndex: rowNumber,
                            endIndex: rowNumber + 1,
                        },
                    },
                },
            ],
        },
    });
}

// --- Sync Functions (Orders & Notifications) ---

export async function getOrders(): Promise<any[]> {
    if (!SPREADSHEET_ID) return [];
    const sheets = await getSheetsClient();
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Orders!A2:G',
        });
        const rows = response.data.values;
        if (!rows) return [];
        return rows.map(row => ({
            id: row[0],
            date: parseInt(row[1]),
            userId: row[2],
            userName: row[3],
            status: row[4],
            items: JSON.parse(row[5] || '[]'),
            userColor: row[6],
        }));
    } catch (err) {
        console.error('Failed to get orders from sheet. Does "Orders" tab exist?', err);
        return [];
    }
}

export async function addOrder(order: any) {
    if (!SPREADSHEET_ID) return;
    try {
        const sheets = await getSheetsClient();
        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Orders!A2:G',
            valueInputOption: 'RAW',
            requestBody: {
                values: [[
                    order.id,
                    order.date,
                    order.userId,
                    order.userName,
                    order.status,
                    JSON.stringify(order.items),
                    order.userColor || '',
                ]],
            },
        });
    } catch (err) {
        console.error('Failed to add order to sheet:', err);
    }
}

export async function getNotifications(): Promise<any[]> {
    if (!SPREADSHEET_ID) return [];
    const sheets = await getSheetsClient();
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Notifications!A2:H',
        });
        const rows = response.data.values;
        if (!rows) return [];
        return rows.map(row => ({
            id: row[0],
            type: row[1],
            message: row[2],
            date: parseInt(row[3]),
            read: row[4] === 'TRUE',
            userId: row[5],
            targetUserId: row[6],
            orderId: row[7],
        }));
    } catch (err) {
        console.error('Failed to get notifications from sheet. Does "Notifications" tab exist?', err);
        return [];
    }
}

export async function addNotificationToSheet(notif: any) {
    if (!SPREADSHEET_ID) return;
    try {
        const sheets = await getSheetsClient();
        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Notifications!A2:H',
            valueInputOption: 'RAW',
            requestBody: {
                values: [[
                    notif.id,
                    notif.type,
                    notif.message,
                    notif.date,
                    notif.read ? 'TRUE' : 'FALSE',
                    notif.userId || '',
                    notif.targetUserId || '',
                    notif.orderId || '',
                ]],
            },
        });
    } catch (err) {
        console.error('Failed to add notification to sheet:', err);
    }
}
