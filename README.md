# CineVault - Netflix-Style Movie Library

A mobile-friendly movie catalog app with scanning capabilities, Google Sheets integration, and a premium Netflix-inspired UI.

## Features

- **Netflix Aesthetic**: Dark mode, glassmorphism UI, fluid transitions.
- **Visual Scan**: Use your phone camera to scan a movie cover (OCR) and find it on TMDb.
- **Manual Entry**: Live search results from TMDb.
- **Watchlist Basket**: Add movies to your local "basket" for a movie night.
- **Google Sheets Database**: All movie data is stored in a Google Sheet.
- **Duplicate Detection**: Automatically increments quantity if a movie already exists.
- **Admin Area**: Password-protected area for adding/deleting movies.

## Setup Instructions

### 1. TMDb API Key
1. Sign up/Log in at [The Movie Database (TMDb)](https://www.themoviedb.org/).
2. Go to **Settings > API** and request an API key.
3. Add it to your `.env.local`:
   ```
   NEXT_PUBLIC_TMDB_API_KEY=your_api_key_here
   ```

### 2. Google Sheets & Cloud Vision API (Free)
1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable **Google Sheets API** and **Cloud Vision API**.
4. Go to **Credentials > Create Credentials > Service Account**.
5. Create the account, then go to the **Keys** tab and **Add Key > Create new key (JSON)**.
6. Copy the entire JSON content and add it to your `.env.local`:
   ```
   GOOGLE_SHEETS_CREDENTIALS='{"type":"service_account","project_id":...}'
   ```
7. Create a Google Sheet. 
8. Add headers in the first row: `Title`, `Genre`, `Language`, `ReleaseDate`, `Rating`, `PosterURL`, `Quantity`.
9. Share the sheet with the Service Account email (found in the JSON) with "Editor" access.
10. Copy the Spreadsheet ID from the URL (the string between `/d/` and `/edit`) and add it to `.env.local`:
    ```
    GOOGLE_SHEETS_ID=your_spreadsheet_id_here
    GOOGLE_CLOUD_VISION_KEY=... # (Optional: the credentials above are used for Vision too)
    ```

### 3. Installation
```bash
npm install
npm run dev
```

## Admin Password
The default admin password is `admin123`. This can be changed in `src/components/AdminArea.tsx`.
