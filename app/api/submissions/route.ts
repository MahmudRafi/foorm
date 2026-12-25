import { NextRequest, NextResponse } from "next/server";
import { appendSubmission, getSubmissions } from "@/lib/sheets";
import { generateSummary } from "@/lib/gemini";

function isAuthorized(req: NextRequest): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  return token === adminPassword;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const choice = String(body?.choice || "").trim();
    const message = String(body?.message || "").trim();

    if (!name || !email || !choice || !message) {
      return NextResponse.json(
        { error: "Name, email, choice, and message are required." },
        { status: 400 }
      );
    }

    const aiSummary = await generateSummary({ name, choice, message });
    const date = new Date().toISOString();

    await appendSubmission({
      date,
      name,
      email,
      choice,
      message,
      aiSummary,
    });

    return NextResponse.json({ ok: true, aiSummary }, { status: 201 });
  } catch (err) {
    console.error("POST /api/submissions error:", err);
    return NextResponse.json(
      { error: "Failed to save submission." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const submissions = await getSubmissions();
    return NextResponse.json({ submissions });
  } catch (err) {
    console.error("GET /api/submissions error:", err);
    return NextResponse.json(
      { error: "Failed to load submissions." },
      { status: 500 }
    );
  }
}
