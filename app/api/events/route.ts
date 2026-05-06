import { NextResponse } from "next/server";
import { fetchInPersonEvents } from "@/lib/eventbrite";

export async function GET() {
  try {
    const events = await fetchInPersonEvents();
    return NextResponse.json({ events });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
