import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    backendUrl: process.env.COSTA_REARTES_BACKEND_URL,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
  });
}
