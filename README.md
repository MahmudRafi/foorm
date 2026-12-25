# Smart Form Website with AI

Next.js (App Router) starter project for **School Event Registration** with:
- Responsive form page (`/`) with required-field validation and confirmation message
- Server-side Gemini AI summary generation (`gemini-3.5-flash-lite` via `@google/genai`) with graceful fallback if AI fails
- Google Sheets storage (`Date`, `Name`, `Email`, `Choice`, `Message`, `AI Summary`)
- Password-protected admin panel (`/admin`) with total count and live search

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Google Sheet with headers in row 1:
   `Date | Name | Email | Choice | Message | AI Summary`
3. Create a Google Cloud Service Account, enable the Google Sheets API, and share the spreadsheet with the service account email as **Editor**.
4. Copy `.env.example` to `.env.local` and fill in your credentials.
5. Run locally:
   ```bash
   npm run dev
   ```

## Deploy to Vercel

1. Push this folder to a GitHub repository (do **not** commit `.env.local`).
2. Import the repository into Vercel.
3. Add `GEMINI_API_KEY`, `GOOGLE_SHEETS_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, and `ADMIN_PASSWORD` in Vercel Environment Variables.
4. Deploy.
