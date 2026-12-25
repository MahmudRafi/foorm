import { google } from "googleapis";

export interface SubmissionRow {
  date: string;
  name: string;
  email: string;
  choice: string;
  message: string;
  aiSummary: string;
}

function getSheetsClient() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawPrivateKey = process.env.GOOGLE_PRIVATE_KEY;
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;

  if (!clientEmail || !rawPrivateKey || !spreadsheetId) {
    throw new Error("Missing Google Sheets environment variables.");
  }

  const privateKey = rawPrivateKey.replace(/\\n/g, "\n");

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });
  const sheetName = process.env.GOOGLE_SHEET_NAME || "Sheet1";

  return { sheets, spreadsheetId, sheetName };
}

export async function ensureHeaderRow(): Promise<void> {
  const { sheets, spreadsheetId, sheetName } = getSheetsClient();
  const range = `${sheetName}!A1:F1`;

  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const values = existing.data.values;
  if (!values || values.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [["Date", "Name", "Email", "Choice", "Message", "AI Summary"]],
      },
    });
  }
}

export async function appendSubmission(row: SubmissionRow): Promise<void> {
  const { sheets, spreadsheetId, sheetName } = getSheetsClient();
  await ensureHeaderRow();

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:F`,
    valueInputOption: "USER_ENTERED",
    insertInputOption: "INSERT_ROWS",
    requestBody: {
      values: [
        [row.date, row.name, row.email, row.choice, row.message, row.aiSummary],
      ],
    },
  });
}

export async function getSubmissions(): Promise<SubmissionRow[]> {
  const { sheets, spreadsheetId, sheetName } = getSheetsClient();

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A:F`,
  });

  const rows = res.data.values || [];
  if (rows.length <= 1) return [];

  return rows.slice(1).map((r) => ({
    date: r[0] || "",
    name: r[1] || "",
    email: r[2] || "",
    choice: r[3] || "",
    message: r[4] || "",
    aiSummary: r[5] || "",
  }));
}
